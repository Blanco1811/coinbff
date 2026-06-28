module.exports = {
  apps: [{
    name: 'bff-site',
    script: 'npm',
    args: 'start',
    cwd: '/home/coinbff-site',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      JWT_SECRET: 'H2OxcGXxflSd8JwrwVlh6KW6s2rER63i-jwt-secret',
      ADMIN_PASSWORD: 'michael12345',
      NEXTAUTH_URL: 'https://coinbff.com',
      NEXTAUTH_SECRET: 'nextauth-secret-key',
      RESEND_API_KEY: 're_4emnTAGQ_71dJtuSa5Qw3iMJsEcH1SD6U'
    },
    env_development: {
      NODE_ENV: 'development',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000,
      JWT_SECRET: 'H2OxcGXxflSd8JwrwVlh6KW6s2rER63i-jwt-secret',
      ADMIN_PASSWORD: 'michael12345',
      NEXTAUTH_URL: 'https://coinbff.com',
      NEXTAUTH_SECRET: 'nextauth-secret-key',
      RESEND_API_KEY: 're_4emnTAGQ_71dJtuSa5Qw3iMJsEcH1SD6U'
    },
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    log_file: './logs/pm2-combined.log',
    time: true
  }]
};