import subprocess, sys, os, time, webbrowser

print("Starting FertiOpt-AI Dev Stack...")

backend = subprocess.Popen(
    [sys.executable, "-m", "uvicorn", "backend.api.server:app",
     "--port", "8000", "--reload"],
    cwd=os.path.dirname(os.path.abspath(__file__)),
)
print("  [Backend] FastAPI   -> http://localhost:8000")
print("  [Docs]              -> http://localhost:8000/docs")

time.sleep(2)

frontend = subprocess.Popen(
    ["npm", "run", "dev"],
    cwd=os.path.join(os.path.dirname(os.path.abspath(__file__)), "frontend"),
    shell=True,
)
print("  [Frontend] Vite dev -> http://localhost:5173")

time.sleep(3)
webbrowser.open("http://localhost:5173")

print("Both servers running. Press Ctrl+C to stop.")
try:
    backend.wait()
except KeyboardInterrupt:
    backend.terminate()
    frontend.terminate()
    print("Stopped.")
