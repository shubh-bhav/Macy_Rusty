@echo off
title Stop MacRust Desk
taskkill /IM macrust-desk.exe /F >nul 2>nul
echo MacRust Desk has been stopped safely. Your Windows 10 and WinRust desktop are untouched.
timeout /t 2 >nul
