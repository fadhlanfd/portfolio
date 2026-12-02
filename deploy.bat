@echo off
setlocal
title Deploy portfolio (GitHub + Vercel)
cd /d "%~dp0"
set "PATH=%PATH%;C:\Program Files\Git\cmd;C:\Program Files\nodejs;%APPDATA%\npm;C:\Program Files\GitHub CLI"

echo ============================================
echo  [1/5] Install dependencies + test build
echo ============================================
call npm install
if errorlevel 1 (echo [ERROR] npm install gagal. & pause & exit /b 1)
call npm run build
if errorlevel 1 (echo [ERROR] Build gagal. Kirim screenshot ke Claude. & pause & exit /b 1)

echo.
echo ============================================
echo  [2/5] GitHub CLI + login GitHub
echo ============================================
where gh >nul 2>&1
if errorlevel 1 (
  echo Menginstall GitHub CLI...
  winget install --id GitHub.cli -e --source winget --accept-package-agreements --accept-source-agreements
)
gh auth status >nul 2>&1
if errorlevel 1 (
  echo Browser akan terbuka. Salin kode yang muncul di sini, lalu login GitHub.
  gh auth login --web --git-protocol https --hostname github.com
  if errorlevel 1 (echo [ERROR] Login GitHub gagal. & pause & exit /b 1)
)
gh auth setup-git
for /f "delims=" %%u in ('gh api user -q .login') do set "GHUSER=%%u"
echo Login sebagai: %GHUSER%

echo.
echo ============================================
echo  [3/5] Commit + push ke github.com/%GHUSER%/portfolio
echo ============================================
if not exist ".git" git init -b main
git config user.name >nul 2>&1 || git config user.name "Fadhlan Fadhlillah"
git config user.email >nul 2>&1 || git config user.email "fadhlan.fadlilah2000@gmail.com"
git add -A
git commit -m "feat: portfolio site (Next.js + Tailwind, contact API)" >nul 2>&1
gh repo view %GHUSER%/portfolio >nul 2>&1
if errorlevel 1 (
  gh repo create portfolio --public --source . --remote origin --description "Portfolio and online CV of Fadhlan Fadhlillah" --push
) else (
  git remote get-url origin >nul 2>&1 || git remote add origin https://github.com/%GHUSER%/portfolio.git
  git branch -M main
  git push -u origin main
)
if errorlevel 1 (echo [ERROR] Push ke GitHub gagal. & pause & exit /b 1)

echo.
echo ============================================
echo  [4/5] Login Vercel
echo ============================================
call npx -y vercel@latest whoami >nul 2>&1
if errorlevel 1 (
  echo Pilih "Continue with GitHub" lalu login di browser.
  call npx -y vercel@latest login
  if errorlevel 1 (echo [ERROR] Login Vercel gagal. & pause & exit /b 1)
)

echo.
echo ============================================
echo  [5/5] Deploy production ke Vercel
echo ============================================
call npx -y vercel@latest --prod --yes
if errorlevel 1 (echo [ERROR] Deploy gagal. Kirim screenshot ke Claude. & pause & exit /b 1)
echo.
echo Menghubungkan project Vercel ke repo GitHub (auto-deploy tiap git push)...
call npx -y vercel@latest git connect --yes

echo.
echo ============================================
echo  SELESAI. URL production tertulis di atas (Production: https://...).
echo  Repo: https://github.com/%GHUSER%/portfolio
echo ============================================
pause
