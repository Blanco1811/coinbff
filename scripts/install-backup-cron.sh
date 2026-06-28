#!/bin/bash

# Script to install the daily backup cron job

SCRIPT_PATH="/home/coinbff-site/scripts/backup-database.sh"
CRON_SCHEDULE="0 2 * * *"  # Daily at 2:00 AM

echo "Installing daily database backup cron job..."

# Check if the backup script exists and is executable
if [ ! -f "$SCRIPT_PATH" ]; then
    echo "ERROR: Backup script not found at $SCRIPT_PATH"
    exit 1
fi

if [ ! -x "$SCRIPT_PATH" ]; then
    echo "ERROR: Backup script is not executable. Run: chmod +x $SCRIPT_PATH"
    exit 1
fi

# Remove any existing backup cron jobs
echo "Removing any existing backup cron jobs..."
crontab -l 2>/dev/null | grep -v "$SCRIPT_PATH" | crontab -

# Add the new cron job
echo "Adding new daily backup cron job..."
(crontab -l 2>/dev/null; echo "$CRON_SCHEDULE $SCRIPT_PATH") | crontab -

if [ $? -eq 0 ]; then
    echo "SUCCESS: Daily backup cron job installed successfully"
    echo "Schedule: Daily at 2:00 AM"
    echo "Script: $SCRIPT_PATH"
    echo ""
    echo "Current crontab:"
    crontab -l | grep "$SCRIPT_PATH"
    echo ""
    echo "To view all cron jobs: crontab -l"
    echo "To remove the backup cron job: crontab -l | grep -v '$SCRIPT_PATH' | crontab -"
else
    echo "ERROR: Failed to install cron job"
    exit 1
fi