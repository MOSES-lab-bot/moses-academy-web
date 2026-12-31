@echo off
cd /d "%~dp0"
python -X utf8 -B server.py --open
if errorlevel 1 pause
