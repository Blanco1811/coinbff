#!/bin/bash

# Daily Database Backup Script for BFF Site
# This script creates a daily backup of the main database and manages retention

# Configuration
MAIN_DB="bff_site"
BACKUP_DB_PREFIX="bffsitebackup"
MYSQL_USER="root"
MYSQL_PASSWORD="michaeL12345ani"
MYSQL_HOST="localhost"
MYSQL_PORT="3306"
DOCKER_CONTAINER="mysql-db"
DATE_FORMAT=$(date +"%Y%m%d")
NEW_BACKUP_DB="${BACKUP_DB_PREFIX}_${DATE_FORMAT}"

# Logging
LOG_FILE="/home/coinbff-site/logs/backup.log"
mkdir -p /home/coinbff-site/logs

log_message() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" >> "$LOG_FILE"
    echo "$1"
}

log_message "Starting daily database backup process"

# Function to check if database exists
database_exists() {
    docker exec "$DOCKER_CONTAINER" mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "USE $1;" 2>/dev/null
    return $?
}

# Delete previous backup databases (keep only today's backup)
log_message "Cleaning up old backup databases"
OLD_BACKUPS=$(docker exec "$DOCKER_CONTAINER" mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "SHOW DATABASES LIKE '${BACKUP_DB_PREFIX}_%';" -s -N 2>/dev/null)

if [ ! -z "$OLD_BACKUPS" ]; then
    while IFS= read -r backup_db; do
        if [ "$backup_db" != "$NEW_BACKUP_DB" ]; then
            log_message "Dropping old backup database: $backup_db"
            docker exec "$DOCKER_CONTAINER" mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "DROP DATABASE IF EXISTS \`$backup_db\`;" 2>/dev/null
            if [ $? -eq 0 ]; then
                log_message "Successfully dropped $backup_db"
            else
                log_message "ERROR: Failed to drop $backup_db"
            fi
        fi
    done <<< "$OLD_BACKUPS"
else
    log_message "No old backup databases found"
fi

# Check if main database exists
if ! database_exists "$MAIN_DB"; then
    log_message "ERROR: Main database '$MAIN_DB' does not exist!"
    exit 1
fi

# Check if today's backup already exists
if database_exists "$NEW_BACKUP_DB"; then
    log_message "Today's backup '$NEW_BACKUP_DB' already exists. Dropping it first."
    docker exec "$DOCKER_CONTAINER" mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "DROP DATABASE IF EXISTS \`$NEW_BACKUP_DB\`;"
    if [ $? -ne 0 ]; then
        log_message "ERROR: Failed to drop existing backup database"
        exit 1
    fi
fi

# Create new backup database
log_message "Creating new backup database: $NEW_BACKUP_DB"
docker exec "$DOCKER_CONTAINER" mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "CREATE DATABASE \`$NEW_BACKUP_DB\`;"
if [ $? -ne 0 ]; then
    log_message "ERROR: Failed to create backup database '$NEW_BACKUP_DB'"
    exit 1
fi

# Create a temporary dump file
TEMP_DUMP="/tmp/bff_site_backup_${DATE_FORMAT}.sql"
log_message "Creating database dump: $TEMP_DUMP"

# Dump the main database
docker exec "$DOCKER_CONTAINER" mysqldump -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" \
    --single-transaction \
    --routines \
    --triggers \
    --events \
    --complete-insert \
    "$MAIN_DB" > "$TEMP_DUMP"

if [ $? -ne 0 ]; then
    log_message "ERROR: Failed to create database dump"
    rm -f "$TEMP_DUMP"
    exit 1
fi

# Import dump into backup database
log_message "Importing data into backup database: $NEW_BACKUP_DB"
docker exec -i "$DOCKER_CONTAINER" mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$NEW_BACKUP_DB" < "$TEMP_DUMP"

if [ $? -eq 0 ]; then
    log_message "SUCCESS: Database backup completed successfully"
    log_message "Backup database created: $NEW_BACKUP_DB"
    
    # Get table count for verification
    TABLE_COUNT=$(docker exec "$DOCKER_CONTAINER" mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "SELECT COUNT(*) as count FROM information_schema.tables WHERE table_schema='$NEW_BACKUP_DB';" -s -N 2>/dev/null)
    log_message "Backup contains $TABLE_COUNT tables"
    
else
    log_message "ERROR: Failed to import data into backup database"
    docker exec "$DOCKER_CONTAINER" mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "DROP DATABASE IF EXISTS \`$NEW_BACKUP_DB\`;"
    rm -f "$TEMP_DUMP"
    exit 1
fi

# Clean up temporary dump file
rm -f "$TEMP_DUMP"
log_message "Cleaned up temporary dump file"

# Show current backup databases
log_message "Current backup databases:"
docker exec "$DOCKER_CONTAINER" mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "SHOW DATABASES LIKE '${BACKUP_DB_PREFIX}_%';" -s -N 2>/dev/null | while read db; do
    log_message "  - $db"
done

log_message "Backup process completed successfully"