@echo off
echo [SYSTEM] Stopping all Python processes...
taskkill /F /IM python.exe /T
echo.
echo [SYSTEM] Python processes stopped.
echo [SYSTEM] Restarting SGR Application...
echo.
python run_app.py
pause
