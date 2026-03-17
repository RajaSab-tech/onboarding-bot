from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Dict, Optional
import os
from agents import Orchestrator
from notifications import notification_service
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str
    history: List[Dict[str, str]] = []
    api_key: str
    progress: Optional[Dict[str, str]] = None
    file_data: Optional[str] = None  # Base64 string
    file_mime: Optional[str] = None  # e.g., image/jpeg

class ProgressUpdate(BaseModel):
    step_id: str
    status: str

# Default global progress for new sessions
default_progress = {
    "welcome": "pending",
    "setup": "pending",
    "docs": "pending",
    "codebase": "pending",
    "access": "pending",
    "learning": "pending",
    "task": "pending"
}

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    api_key = request.api_key or os.getenv("GEMINI_API_KEY")
    
    if not api_key:
        raise HTTPException(status_code=400, detail="API Key is required")
    
    try:
        orchestrator = Orchestrator(api_key)
        agent_key = await orchestrator.route_request(request.message, request.history)
        response_text = await orchestrator.get_response(
            agent_key, 
            request.message, 
            request.history,
            file_data=request.file_data,
            file_mime=request.file_mime
        )
        
        # Determine progress state to return
        current_progress = request.progress.copy() if request.progress else default_progress.copy()
        
        if agent_key in current_progress:
            # If it was pending, mark as in-progress and notify
            if current_progress[agent_key] == "pending":
                current_progress[agent_key] = "in-progress"
                await notification_service.notify_onboarding_milestone("A new developer", agent_key)
            
        return {
            "response": response_text,
            "agent": agent_key,
            "progress": current_progress
        }
    except Exception as e:
        print(f"Chat Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/progress")
async def get_progress():
    return default_progress

@app.post("/update-progress")
async def update_progress(update: ProgressUpdate):
    # This is now mostly handled client-side per-session, 
    # but we keep it for compatibility or server-side overrides.
    return {"status": "success"}

# Serving Frontend through FastAPI for secure origin (Mic/Webcam support)
# We mount this last so it doesn't shadow the API routes
frontend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend"))
app.mount("/", StaticFiles(directory=frontend_dir, html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
