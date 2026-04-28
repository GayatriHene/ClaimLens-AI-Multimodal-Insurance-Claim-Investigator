import sys
import os
import traceback

# Add backend to path
backend_dir = r'c:\Users\Abhishek\OneDrive\documents\ClaimLens-AI\claim-lens-ai-backend'
sys.path.insert(0, backend_dir)
os.chdir(backend_dir)

log = open(r'c:\temp\uvicorn_run.log', 'w', encoding='utf-8')

def write_log(msg):
    log.write(msg + '\n')
    log.flush()

write_log("Starting uvicorn startup test...")

try:
    write_log("Importing uvicorn...")
    import uvicorn
    write_log("uvicorn imported OK")
    
    write_log("Importing app.main...")
    from app.main import app
    write_log("app.main imported OK")
    
    write_log(f"App title: {app.title}")
    write_log("Starting uvicorn server on 127.0.0.1:8000...")
    
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        reload=False,
        log_level="debug"
    )
    
    write_log("uvicorn exited normally")
    
except Exception as e:
    write_log(f"ERROR: {type(e).__name__}: {e}")
    write_log(traceback.format_exc())

log.close()
