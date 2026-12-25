@echo off
setlocal
cd /d "%~dp0"
title AEM - Energy Lab
echo AEM Energy Lab - Local digital twin
if exist ".venv\Scripts\python.exe" goto check
where py >nul 2>nul
if not errorlevel 1 (
    py -3.13 -m venv ".venv" 2>nul
    if exist ".venv\Scripts\python.exe" goto check
    py -3.12 -m venv ".venv" 2>nul
    if exist ".venv\Scripts\python.exe" goto check
)
where python >nul 2>nul
if errorlevel 1 goto missing
python -m venv ".venv"
if errorlevel 1 goto failed
:check
".venv\Scripts\python.exe" -c "import torch,gymnasium,fastapi,uvicorn,pandas,numpy,yaml; assert torch.__version__.startswith('2.12.1'); assert gymnasium.__version__ == '1.3.0'" >nul 2>nul
if not errorlevel 1 goto launch
echo Installing CPU dependencies for first launch. Internet required once.
".venv\Scripts\python.exe" -m pip install -r requirements.txt
if errorlevel 1 goto failed
:launch
echo Open http://127.0.0.1:8765 if the browser does not open automatically.
".venv\Scripts\python.exe" launch.py
if errorlevel 1 goto failed
goto end
:missing
echo Python 3.12 or 3.13 is required. Install the official 64-bit Python first.
goto failed
:failed
echo Startup did not finish. Please capture the message above.
pause
:end
