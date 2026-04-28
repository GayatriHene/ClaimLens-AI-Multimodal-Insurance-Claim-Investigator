@echo off
cd /d "c:\Users\Abhishek\OneDrive\documents\ClaimLens-AI\claim-lens-ai-backend"
echo Starting ClaimLens AI Backend...
echo Working directory: %CD%
call venv\Scripts\activate.bat
echo Virtual environment activated
echo Running uvicorn...
venv\Scripts\uvicorn.exe app.main:app --host 0.0.0.0 --port 8000 --reload --log-level debug
pause
