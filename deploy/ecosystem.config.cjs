module.exports = {
  apps: [
    {
      name: 'loan-settlement-expert',
      script: 'npm',
      args: 'start -- -p 3005',
      cwd: '/var/www/loansettlementexpert',
      autorestart: true,
      watch: false,
      max_memory_restart: '800M',
      env: {
        NODE_ENV: 'production',
        PORT: 3005,
        NEXT_PUBLIC_APP_URL: 'https://loansettlementexpert.in',
        NEXT_PUBLIC_SITE_URL: 'https://loansettlementexpert.in',
        LSE_DATA_DIR: '/var/www/loansettlementexpert/data',
      },
    },
    {
      name: 'loan-settle-admin',
      script: 'node_modules/.bin/next',
      args: 'start -p 3006',
      cwd: '/var/www/loansettlementexpert/admin',
      autorestart: true,
      watch: false,
      max_memory_restart: '800M',
      env: {
        NODE_ENV: 'production',
        PORT: 3006,
        PUBLIC_SITE_URL: 'http://127.0.0.1:3005',
        PUBLIC_COM_SITE_URL: 'http://127.0.0.1:3005',
        LSE_DATA_DIR: '/var/www/loansettlementexpert/data',
      },
    },
  ],
};
