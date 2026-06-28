# Docker Setup for MySQL and phpMyAdmin

This setup provides a MySQL database and phpMyAdmin interface using Docker Compose.

## Prerequisites

Make sure Docker and Docker Compose are installed on your system:

```bash
# Install Docker (Ubuntu/Debian)
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add your user to docker group (to run without sudo)
sudo usermod -aG docker $USER
# Log out and log back in for this to take effect

# Install Docker Compose (if not included with Docker)
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

## Usage

### Start the services:
```bash
docker-compose up -d
```

### Stop the services:
```bash
docker-compose down
```

### View logs:
```bash
docker-compose logs mysql
docker-compose logs phpmyadmin
```

## Access Points

- **MySQL Database**: 
  - Host: `localhost`
  - Port: `3306`
  - Username: `root`
  - Password: `michaeL12345ani`
  - Database: `bff_site`

- **phpMyAdmin**: 
  - URL: http://localhost:8080
  - Username: `root`
  - Password: `michaeL12345ani`

## Database Connection

Update your `.env.local` file with:
```
DATABASE_URL="mysql://root:michaeL12345ani@localhost:3306/bff_site"
```

## Security Note

⚠️ **Important**: This configuration is for development only. The root user has access from any IP with a known password. Do not use this setup in production.

For production:
1. Create a specific database user with limited privileges
2. Use environment variables for passwords
3. Restrict network access
4. Use proper firewall rules

## Troubleshooting

### Port conflicts:
If port 3306 or 8080 are already in use, modify the ports in `docker-compose.yml`:

```yaml
ports:
  - "3307:3306"  # Change MySQL to port 3307
  # or
  - "8081:80"    # Change phpMyAdmin to port 8081
```

### Permission issues:
```bash
# Fix MySQL data directory permissions
sudo chown -R 999:999 mysql_data
```

### Reset everything:
```bash
docker-compose down -v  # This will delete all data
docker-compose up -d
```