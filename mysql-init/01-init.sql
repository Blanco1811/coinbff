-- Set password for root user
ALTER USER 'root'@'localhost' IDENTIFIED BY 'michaeL12345ani';

-- Create root user for remote access
CREATE USER IF NOT EXISTS 'root'@'%' IDENTIFIED BY 'michaeL12345ani';
GRANT ALL PRIVILEGES ON *.* TO 'root'@'%' WITH GRANT OPTION;

-- Ensure no anonymous users exist
DELETE FROM mysql.user WHERE user='';

-- Remove users with empty authentication_string (MySQL 8.0)
DELETE FROM mysql.user WHERE authentication_string='';

-- Flush privileges to apply changes
FLUSH PRIVILEGES;

-- Create the bff_site database if it doesn't exist
CREATE DATABASE IF NOT EXISTS bff_site;