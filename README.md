# Developer Onboarding Bot

An AI-powered multi-agent onboarding assistant designed to help new developers integrate quickly.

## Architecture
- **Orchestrator**: Routes user queries to specialized agents.
- **Specialized Agents**:
  1. **Welcome Agent**: Culture and policies.
  2. **Technical Agent**: Environment and tools setup.
  3. **Docs Agent**: Internal documentation and standards.
  4. **Mentor Agent**: First tasks and workflows.
  5. **Support Agent**: FAQ and issue escalation.
- **Backend**: FastAPI (Python) using Gemini 1.5 Flash.
- **Frontend**: Premium Vanilla JS/CSS/HTML (Glassmorphism, Dark Mode).

## Setup
1. Ensure you have Python 3.10+ installed.
2. The system expects a virtual environment in `backend/venv`.
3. An API Key for Google Gemini is required.

## How to Run
1. Open a terminal in the `onboarding-bot` directory.
2. Run `python run_app.py`.
3. Enter your Gemini API key in the top bar of the web interface.
4. Start chatting with your onboarding assistant!

## Progress Tracking
The sidebar tracks your progress through different onboarding modules as you interact with the agents.

## 🔮 Future Enhancements
We are continuously improving the bot. Check out our [Roadmap](ROADMAP.md) for details on:
- Slack/Teams integration
- Voice interface
- Real-time repo scanning
- Auto-task assignment
- Analytics dashboard
- AI-driven performance tracking
