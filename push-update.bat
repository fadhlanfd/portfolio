@echo off
setlocal
title Push update to GitHub (auto-deploys to Vercel)
cd /d "%~dp0"
set "PATH=%PATH%;C:\Program Files\Git\cmd;C:\Program Files\nodejs;C:\Program Files\GitHub CLI"
rem files removed in this update
git rm -q --ignore-unmatch src/components/demo/CommitFeed.tsx src/app/api/github/route.ts
if exist "src\app\api\github" rmdir /s /q "src\app\api\github"
if exist "src\components\demo\CommitFeed.tsx" del /q "src\components\demo\CommitFeed.tsx"
git add -A
git commit -m "feat: IVR prompts in Fadhlan's recorded voice; remove GitHub commit feed"
git push
if errorlevel 1 (echo [ERROR] Push gagal. Kirim screenshot ke Claude. & pause & exit /b 1)
echo.
echo SELESAI. Vercel akan deploy otomatis dalam 1-2 menit:
echo https://fadhlan-fadhlillah.vercel.app
pause
