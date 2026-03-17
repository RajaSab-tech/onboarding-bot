import subprocess
import webbrowser
import time
import os
import sys

def run_app():
    print("Starting Developer Onboarding Bot...")
    
    # Path to backend
    backend_dir = os.path.join(os.getcwd(), "backend")

    # Start Backend
    print("Launching Backend Server (Port 8000)...")
    backend_process = subprocess.Popen(
        ["python", "main.py"],
        cwd=backend_dir
    )
    
    # Wait a bit for server to start
    time.sleep(3)
    
    # Open Frontend
    print("Opening Frontend via Local Server...")
    webbrowser.open("http://localhost:8000")
    
    print("\nSystem is running!")
    print("Keep this window open to maintain the backend connection.")
    print("Press Ctrl+C to shut down.")
    
    try:
        backend_process.wait()
    except KeyboardInterrupt:
        print("\nShutting down...")
        backend_process.terminate()

if __name__ == "__main__":
    run_app()
