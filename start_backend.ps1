Set-Location "c:\Users\Abhishek\OneDrive\documents\ClaimLens-AI\claim-lens-ai-backend"
Write-Host "Starting ClaimLens AI Backend from: $(Get-Location)"
Write-Host "Testing Python venv..."
& ".\venv\Scripts\python.exe" --version
Write-Host "Starting uvicorn server..."
& ".\venv\Scripts\uvicorn.exe" app.main:app --host 0.0.0.0 --port 8000 --reload --log-level debug
