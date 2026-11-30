@echo off
REM Arranca el servidor y la tienda, cada uno en su ventana, y abre el navegador
cd /d "%~dp0"
start "Servidor" cmd /k "cd servidor && npm run dev"
start "Tienda" cmd /k "cd cliente && npm run dev"
timeout /t 5 >nul
start http://localhost:5173
