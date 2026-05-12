@echo off
start "CareSync ML" cmd /k "d:\Documents\CareSync\start-ml.bat"
timeout /t 5 /nobreak >nul
start "CareSync Backend" cmd /k "d:\Documents\CareSync\start-backend.bat"
timeout /t 15 /nobreak >nul
start "CareSync Frontend" cmd /k "d:\Documents\CareSync\start-frontend.bat"
echo.
echo CareSync is starting up...
echo ML Service:  http://localhost:5000
echo Backend:     http://localhost:8080
echo Frontend:    http://127.0.0.1:5173
echo.
