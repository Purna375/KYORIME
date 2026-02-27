#!/bin/bash

# Phase 3 Setup Script - Email Notifications System
# This script sets up the email notification system for Kyorime

echo "🚀 Setting up Phase 3: Email Notifications & Automation"
echo "======================================================="

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if we're in the backend directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Error: Please run this script from the backend directory${NC}"
    exit 1
fi

# Step 1: Install dependencies
echo -e "\n${YELLOW}Step 1: Installing dependencies...${NC}"
npm install nodemailer node-cron

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Dependencies installed successfully${NC}"
else
    echo -e "${RED}❌ Failed to install dependencies${NC}"
    exit 1
fi

# Step 2: Check .env configuration
echo -e "\n${YELLOW}Step 2: Checking email configuration...${NC}"

if [ ! -f ".env" ]; then
    echo -e "${RED}❌ .env file not found${NC}"
    echo -e "${YELLOW}Creating .env from .env.example...${NC}"
    cp .env.example .env
    echo -e "${YELLOW}⚠️  Please update .env with your email credentials:${NC}"
    echo "   - SMTP_HOST"
    echo "   - SMTP_PORT"
    echo "   - SMTP_USER"
    echo "   - SMTP_PASS"
    exit 1
fi

# Check for email configuration
if grep -q "SMTP_USER=your-email@gmail.com" .env; then
    echo -e "${YELLOW}⚠️  Email credentials not configured in .env${NC}"
    echo -e "${YELLOW}Please update the following in .env:${NC}"
    echo "   - SMTP_USER=your-email@gmail.com"
    echo "   - SMTP_PASS=your-16-char-app-password"
    echo ""
    echo -e "${YELLOW}For Gmail setup:${NC}"
    echo "   1. Enable 2-Factor Authentication"
    echo "   2. Visit https://myaccount.google.com/apppasswords"
    echo "   3. Generate app password for 'Mail'"
    echo "   4. Copy to SMTP_PASS in .env"
else
    echo -e "${GREEN}✅ Email configuration found in .env${NC}"
fi

# Step 3: Database migration
echo -e "\n${YELLOW}Step 3: Database migration${NC}"
echo "Please run this SQL in your Supabase SQL editor:"
echo -e "${GREEN}====================================================${NC}"
cat database/email_notifications_schema.sql
echo -e "${GREEN}====================================================${NC}"
echo ""
read -p "Have you run the database migration? (y/n): " migration_done

if [ "$migration_done" != "y" ]; then
    echo -e "${YELLOW}⚠️  Please run the migration and try again${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Database migration confirmed${NC}"

# Step 4: Start server
echo -e "\n${YELLOW}Step 4: Starting backend server...${NC}"
echo "The server will start with:"
echo "   ✅ Email service initialized"
echo "   ✅ Cron jobs for automated reminders"
echo "   ✅ Competition status auto-updates"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop the server${NC}"
echo ""

npm run dev
