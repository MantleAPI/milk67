@echo off
cd /d "%~dp0"
title 67 - Local game only
where node >nul 2>nul || (echo Please install Node.js 24 first. & pause & exit /b 1)
set "PORT=6767"
echo Local practice only. Keep this window open while playing.
start "" "http://127.0.0.1:6767/"
node server.mjs
if errorlevel 1 pause
