@echo off
title FertiOpt-AI Launcher
echo ========================================================
echo   Starting FertiOpt-AI Full Stack (FastAPI + React Vite)
echo ========================================================
cd /d "%~dp0"

REM Launch full stack via start_dev.py (starts uvicorn :8000 & vite :5173)
python start_dev.py

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [Error] Failed to start. Make sure Python and Node.js are installed.
    pause
)
