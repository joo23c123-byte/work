@echo off
setlocal
title Bureau des agents

rem ============================================================
rem  Bureau des agents - install + launch
rem  Put this file in C:\ai_agents and double-click it.
rem  First run: clones the repo and installs packages.
rem  Next runs: just starts the app.
rem ============================================================

set "BASE=C:\ai_agents"
set "APP=%BASE%\bureau-des-agents"
set "REPO=https://github.com/devlikemasta/bureau-des-agents.git"
set "URL=http://localhost:4848"

rem ---- prerequisites ------------------------------------------
where node >nul 2>&1 || (
  echo [ERROR] Node.js not found. Install the LTS version from https://nodejs.org
  goto :fail
)
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=18)?0:1)"
if errorlevel 1 (
  echo [ERROR] Node.js 22.18 or newer is required. Current version:
  node -v
  goto :fail
)
where git >nul 2>&1 || (
  echo [ERROR] Git not found. Install it from https://git-scm.com
  goto :fail
)
where claude >nul 2>&1 || (
  echo [WARN] Claude Code CLI not found in PATH.
  echo        Install Claude Code and log in by running "claude" once.
  echo.
)

rem ---- install (first run only) -------------------------------
if not exist "%BASE%" mkdir "%BASE%"

if not exist "%APP%\package.json" (
  echo [1/2] Downloading Bureau des agents into %APP% ...
  git clone "%REPO%" "%APP%" || goto :fail
)

cd /d "%APP%" || goto :fail

if not exist "node_modules" (
  echo [2/2] Installing packages ^(npm install^) ...
  call npm install || goto :fail
)

rem ---- launch -------------------------------------------------
echo.
echo Starting... the browser will open %URL%
echo Press Ctrl+C in this window to stop.
echo.
start "" /min cmd /c "timeout /t 6 /nobreak >nul & start %URL%"
call npm start
goto :end

:fail
echo.
echo Setup stopped because of the error above.

:end
echo.
pause
endlocal
