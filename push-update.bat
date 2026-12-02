@echo off
setlocal
title Push update to GitHub (auto-deploys to Vercel)
cd /d "%~dp0"
set "PATH=%PATH%;C:\Program Files\Git\cmd;C:\Program Files\nodejs;C:\Program Files\GitHub CLI"
git add -A
git commit -m "feat: browser IVR call demo with Postgres call records and live dashboard"
git push
if errorlevel 1 (echo [ERROR] Push gagal. Kirim screenshot ke Claude. & pause & exit /b 1)
echo.
echo SELESAI. Vercel akan deploy otomatis dalam 1-2 menit:
echo https://fadhlan-fadhlillah.vercel.app
pause
