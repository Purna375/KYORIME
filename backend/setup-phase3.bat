@echo off
REM Phase 3 Setup Script - Email Notifications System (Windows)
REM This script sets up the email notification system for Kyorime

echo ============================================================
echo   Setting up Phase 3: Email Notifications and Automation
echo ============================================================
echo.

REM Check if we're in the backend directory
if not exist "package.json" (
    echo [ERROR] Please run this script from the backend directory
    exit /b 1
)

REM Step 1: Install dependencies
echo.
echo [STEP 1] Installing dependencies...
call npm install nodemailer node-cron

if errorlevel 1 (
    echo [ERROR] Failed to install dependencies
    exit /b 1
)
echo [SUCCESS] Dependencies installed successfully
echo.

REM Step 2: Check .env configuration
echo [STEP 2] Checking email configuration...

if not exist ".env" (
    echo [ERROR] .env file not found
    echo Creating .env from .env.example...
    copy .env.example .env
    echo.
    echo [WARNING] Please update .env with your email credentials:
    echo    - SMTP_HOST
    echo    - SMTP_PORT
    echo    - SMTP_USER
    echo    - SMTP_PASS
    echo.
    pause
    exit /b 1
)

findstr "SMTP_USER=your-email@gmail.com" .env >nul
if %errorlevel% equ 0 (
    echo [WARNING] Email credentials not configured in .env
    echo Please update the following in .env:
    echo    - SMTP_USER=your-email@gmail.com
    echo    - SMTP_PASS=your-16-char-app-password
    echo.
    echo For Gmail setup:
    echo    1. Enable 2-Factor Authentication
    echo    2. Visit https://myaccount.google.com/apppasswords
    echo    3. Generate app password for 'Mail'
    echo    4. Copy to SMTP_PASS in .env
    echo.
    pause
) else (
    echo [SUCCESS] Email configuration found in .env
)
echo.

REM Step 3: Database migration
echo [STEP 3] Database migration
echo Please run this SQL in your Supabase SQL editor:
echo ====================================================
type database\email_notifications_schema.sql
echo ====================================================
echo.
set /p migration_done="Have you run the database migration? (y/n): "

if /i not "%migration_done%"=="y" (
    echo [WARNING] Please run the migration and try again
    pause
    exit /b 1
)

echo [SUCCESS] Database migration confirmed
echo.

REM Step 4: Start server
echo [STEP 4] Starting backend server...
echo The server will start with:
echo    [OK] Email service initialized
echo    [OK] Cron jobs for automated reminders
echo    [OK] Competition status auto-updates
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev
