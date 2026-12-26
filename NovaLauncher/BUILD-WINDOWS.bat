@echo off
setlocal
chcp 65001 >nul
title NovaLauncher 0.5.0 - Windows Installer Build
cd /d "%~dp0"

echo ===============================================
echo   NovaLauncher 0.5.0 - LINE TEAM
echo   Windows x64 installer builder
echo ===============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js was not found. Install Node.js 20 or newer.
  echo https://nodejs.org/
  goto :fail
)

where npm >nul 2>nul
if errorlevel 1 (
  echo ERROR: npm was not found. Reinstall Node.js with npm enabled.
  goto :fail
)

echo [1/2] Installing project dependencies...
call npm install
if errorlevel 1 goto :fail

echo.
echo [2/2] Building NovaLauncher-Setup-0.5.0.exe...
call npm run dist:win
if errorlevel 1 goto :fail

if not exist "release\NovaLauncher-Setup-0.5.0.exe" (
  echo ERROR: Build command finished but the expected EXE was not found.
  goto :fail
)

echo.
echo SUCCESS: release\NovaLauncher-Setup-0.5.0.exe
start "" "%~dp0release"
pause
exit /b 0

:fail
set "BUILD_EXIT=%ERRORLEVEL%"
if "%BUILD_EXIT%"=="0" set "BUILD_EXIT=1"
echo.
echo BUILD FAILED. Check the error messages above.
pause
exit /b %BUILD_EXIT%
