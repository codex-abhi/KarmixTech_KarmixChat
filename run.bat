@echo off
cd /d "%~dp0"
echo Starting KarmixChat on http://localhost:8000
php -S localhost:8000
