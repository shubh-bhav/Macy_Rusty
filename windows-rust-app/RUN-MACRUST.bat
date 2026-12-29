@echo off
title MacRust Desk - Windows 10 Launcher
cd /d "%~dp0"

echo.
echo  ============================================
echo   MacRust Desk v0.1 (Windows 10 Rust App)
echo  ============================================
echo.

where cargo >nul 2>nul
if %errorlevel% neq 0 (
    echo  Rust is not installed on this PC yet.
    echo.
    echo  Option 1: Press any key to try automatic install with winget.
    echo  Option 2: Close this window and install from https://rustup.rs
    echo.
    pause
    winget install --id Rustlang.Rustup -e --accept-source-agreements --accept-package-agreements
    if exist "%USERPROFILE%\.cargo\bin\cargo.exe" (
        set "PATH=%USERPROFILE%\.cargo\bin;%PATH%"
    ) else (
        echo.
        echo  Please restart this PC after Rust finishes installing,
        echo  then double-click RUN-MACRUST.bat again.
        pause
        exit /b 1
    )
)

echo  Building fast release version (first time takes 1-3 minutes)...
echo  Next times will launch in less than 1 second!
echo.
cargo build --release
if %errorlevel% neq 0 (
    echo.
    echo  Build stopped. If it mentions "link.exe" or "MSVC", install
    echo  "Visual Studio Build Tools" -> "Desktop development with C++".
    echo  Then double-click RUN-MACRUST.bat again.
    pause
    exit /b 1
)

echo.
echo  Starting MacRust Desk alongside WinRust...
start "" "%~dp0target\release\macrust-desk.exe"
exit /b 0
