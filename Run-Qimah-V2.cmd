@echo off
setlocal
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" exit /b 1
start "" "http://127.0.0.1:8502/"
".venv\Scripts\python.exe" -m uvicorn server:app --app-dir qimah-v2 --host 127.0.0.1 --port 8502
if errorlevel 1 pause
