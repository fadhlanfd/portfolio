@echo off
setlocal
title Hapus rekaman suara dari repo + riwayat GitHub
cd /d "%~dp0"
set "PATH=%PATH%;C:\Program Files\Git\cmd"
set FILTER_BRANCH_SQUELCH_WARNING=1

echo [1/4] Hapus panduan rekaman dari repo...
git rm -q --ignore-unmatch telephony/elevenlabs-guide.md telephony/voice-script.md
git add -A
git commit -q -m "chore: remove voice recording guides"

git diff --quiet && git diff --cached --quiet
if errorlevel 1 (echo [ERROR] Ada perubahan yang belum di-commit. Kirim screenshot ke Claude. & pause & exit /b 1)

echo [2/4] Hapus semua file audio dari SELURUH riwayat commit...
git filter-branch -f --index-filter "git rm -r -q --cached --ignore-unmatch public/audio" --prune-empty -- --all
if errorlevel 1 (echo [ERROR] Gagal menulis ulang riwayat. & pause & exit /b 1)

echo [3/4] Bersihkan sisa lokal...
for /f "delims=" %%r in ('git for-each-ref --format^="%%(refname)" refs/original/') do git update-ref -d "%%r"
git reflog expire --expire=now --all
git gc -q --prune=now

echo [4/4] Force push ke GitHub...
git push --force origin main
if errorlevel 1 (echo [ERROR] Push gagal. Kirim screenshot ke Claude. & pause & exit /b 1)

echo.
echo SELESAI. Riwayat repo sudah bersih dari file suara.
pause
