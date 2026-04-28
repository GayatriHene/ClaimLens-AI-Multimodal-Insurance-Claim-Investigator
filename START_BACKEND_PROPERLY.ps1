# ✅ PROPER BACKEND STARTUP SCRIPT
# This script ensures the backend starts from the CORRECT working directory

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "🚀 Starting ClaimLens-AI Backend" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan

# Kill any existing Python processes running Uvicorn
Write-Host "`n[1/4] Cleaning up old processes..." -ForegroundColor Yellow
Get-Process python -ErrorAction SilentlyContinue | Where-Object {$_.CommandLine -like '*uvicorn*'} | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Navigate to the backend directory (CRITICAL!)
Write-Host "[2/4] Changing to backend directory..." -ForegroundColor Yellow
Set-Location "c:\Users\Abhishek\OneDrive\documents\ClaimLens-AI\claim-lens-ai-backend"
Write-Host "✓ Current directory: $(Get-Location)" -ForegroundColor Green

# Verify the app module exists
Write-Host "[3/4] Verifying app module exists..." -ForegroundColor Yellow
if (Test-Path "app\main.py") {
    Write-Host "✓ Found app/main.py" -ForegroundColor Green
} else {
    Write-Host "✗ ERROR: app/main.py not found!" -ForegroundColor Red
    exit 1
}

# Start the backend server
Write-Host "[4/4] Starting Uvicorn server..." -ForegroundColor Yellow
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "🎯 Server Details:" -ForegroundColor Green
Write-Host "   URL: http://127.0.0.1:8000" -ForegroundColor Cyan
Write-Host "   Docs: http://127.0.0.1:8000/docs" -ForegroundColor Cyan
Write-Host "   Command: python -m uvicorn app.main:app --reload" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Run the server (this blocks until interrupted)
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

Write-Host ""
Write-Host "Server stopped." -ForegroundColor Yellow
