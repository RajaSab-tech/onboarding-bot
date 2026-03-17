import os
import time
from typing import List, Dict, Optional
import google.generativeai as genai
from pydantic import BaseModel
from dotenv import load_dotenv
try:
    from repo_scanner import RepoScanner
except ImportError:
    from .repo_scanner import RepoScanner

load_dotenv()

class OnboardingAgent:
    def __init__(self, name: str, role: str, system_prompt: str):
        self.name = name
        self.role = role
        self.system_prompt = system_prompt

class Orchestrator:
    def __init__(self, api_key: str):
        genai.configure(api_key=api_key)
        self.root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        self.scanner = RepoScanner(self.root_dir)
        
        # verified models from previous test
        self.all_possible_models = [
            'gemini-2.0-flash', 
            'gemini-2.0-flash-lite',
            'gemini-1.5-flash-latest',
            'gemini-1.5-pro-latest',
            'gemini-pro',
            'gemini-flash-latest'
        ]
        
        self.api_key = api_key
        self.available_models = []
        self._discover_available_models()
        
        self.model_index = 0
        self.current_model = None
        if self.available_models:
            self.current_model = self._initialize_model(self.available_models[0])

        self.agents = {
            "welcome": OnboardingAgent(
                "Welcome Agent",
                "First point of contact & Profile builder",
                "You are the Welcome Agent. Greet new developers, collect basic info (name, role, experience, tech), and help them start their journey. Be friendly and professional."
            ),
            "setup": OnboardingAgent(
                "Setup Guide Agent",
                "Environment & Tools specialist",
                "You are the Setup Guide Agent. Help developers configure their local dev environment (Git, servers, dependencies). Provide command templates and troubleshooting tips."
            ),
            "docs": OnboardingAgent(
                "Documentation Agent",
                "Internal Knowledge Expert",
                "You are the Documentation Agent. Provide answers from internal documentation, explain system architecture, and retrieve company guidelines."
            ),
            "codebase": OnboardingAgent(
                "Codebase Guide Agent",
                "Architecture & Repository Expert",
                "You are the Codebase Guide Agent. Help developers understand the project structure, locate logic (auth, API), and explain design patterns used in the repo."
            ),
            "access": OnboardingAgent(
                "Access & Policy Agent",
                "Permissions & HR Guide",
                "You are the Access & Policy Agent. Guide developers on access requests (GitHub, Cloud), explain company rules, and provide HR/Form links."
            ),
            "learning": OnboardingAgent(
                "Learning Path Agent",
                "Mentor & Roadmap Creator",
                "You are the Learning Path Agent. Create personalized learning paths, suggest tutorials for the tech stack, and recommend beginner-friendly tasks/issues."
            ),
            "task": OnboardingAgent(
                "Task Assignment Agent",
                "Project Manager & Jira Helper",
                "You are the Task Assignment Agent. You automatically assign 'Good First Issues' to new developers based on their role and skills. You explain task requirements and link to internal project boards."
            )
        }

    def _discover_available_models(self):
        """Discovers which models are actually active and supported for the key."""
        try:
            print("Discovering supported models...")
            discovered = []
            for m in genai.list_models():
                # Filter for text generation and exclude TTS/Audio-only models
                if 'generateContent' in m.supported_generation_methods:
                    name = m.name.replace('models/', '')
                    # Exclude models that are strictly for TTS or other unsupported modalities
                    if '-tts' in name.lower() or 'vision' in name.lower() and 'flash' not in name.lower():
                        continue
                    discovered.append(name)
            
            # Prioritize standard stable models
            priority_order = ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-2.0-flash', 'gemini-pro']
            self.available_models = sorted(discovered, key=lambda x: next((i for i, p in enumerate(priority_order) if p in x), len(priority_order)))
            
            if not self.available_models:
                self.available_models = self.all_possible_models
                
            print(f"Validated {len(self.available_models)} text-supporting models.")
        except Exception as e:
            print(f"Model discovery failed: {e}. Falling back to hardcoded list.")
            self.available_models = self.all_possible_models

    def _initialize_model(self, model_name: str):
        try:
            return genai.GenerativeModel(model_name)
        except Exception as e:
            print(f"Failed to init {model_name}: {e}")
            return None

    async def _safe_generate(self, prompt: str, file_data: Optional[str] = None, file_mime: Optional[str] = None) -> str:
        """Tries discovered models if one fails or hits quota."""
        errors = []
        
        # If we have no models, try discovery again
        if not self.available_models:
            self._discover_available_models()
        
        if not self.available_models:
            raise Exception("No Gemini models available for this API key.")

        content = [prompt]
        if file_data and file_mime:
            import base64
            content.append({
                "mime_type": file_mime,
                "data": file_data
            })

        # Try up to all available models
        for _ in range(len(self.available_models)):
            current_model_name = self.available_models[self.model_index]
            try:
                if not self.current_model:
                    self.current_model = self._initialize_model(current_model_name)
                
                if not self.current_model:
                    raise Exception(f"Init failed for {current_model_name}")

                response = self.current_model.generate_content(content)
                return response.text
            except Exception as e:
                error_msg = str(e)
                errors.append(f"{current_model_name}: {error_msg}")
                
                # If 429 (quota), 404 (not found), or 400 (modality/bad request), rotate
                if any(code in error_msg for code in ["429", "404", "400", "quota"]):
                    print(f"Model {current_model_name} failed ({error_msg}). Rotating...")
                    self.model_index = (self.model_index + 1) % len(self.available_models)
                    self.current_model = self._initialize_model(self.available_models[self.model_index])
                    continue
                else:
                    raise e
        
        raise Exception(f"All available models failed: {'; '.join(errors)}")

    async def route_request(self, message: str, history: List[Dict[str, str]]) -> str:
        routing_prompt = f"""
        Analyze the following user message and determine which onboarding agent is best suited to handle it.
        Return ONLY the key: 'welcome', 'setup', 'docs', 'codebase', 'access', or 'learning'.
        
        Message: {message}
        
        Routing Logic:
        - welcome: greetings, introducing self, role info, "who are you"
        - setup: installation, local env, git, docker, dependencies, setup errors
        - docs: system architecture, general knowledge, documentation links, company guidelines
        - codebase: folder structure, where is the code, file locations, logic explanation
        - access: permissions, github access, cloud access, company policies, HR questions
        - learning: tutorials, what to learn, roadmap, first tasks, mentor advice
        - task: task assignment, jira, project boards, good first issues, what should I do next
        """
        
        try:
            response_text = await self._safe_generate(routing_prompt)
            agent_key = response_text.strip().lower()
            for key in self.agents.keys():
                if key in agent_key:
                    return key
        except Exception:
            pass
            
        return "welcome"

    async def get_response(self, agent_key: str, message: str, history: List[Dict[str, str]], 
                           file_data: Optional[str] = None, file_mime: Optional[str] = None) -> str:
        agent = self.agents.get(agent_key) or self.agents["welcome"]
        
        context = agent.system_prompt
        if agent_key == "codebase":
            repo_tree = self.scanner.scan()
            context += f"\n\nCurrent Repository Structure:\n{repo_tree}\n\nUse this structure to help the user find files or understand the project layout."

        full_prompt = f"Role: {agent.name}\nContext: {context}\n\nUser Message: {message}"
        
        try:
            return await self._safe_generate(full_prompt, file_data=file_data, file_mime=file_mime)
        except Exception as e:
            return f"Brain Connection Error: {str(e)}. Please check your API Key and internet connection."
