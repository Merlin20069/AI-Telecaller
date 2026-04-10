@echo off
echo 🚀 Restarting AI Telecaller Server...
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak >nul
node server.js
pause

