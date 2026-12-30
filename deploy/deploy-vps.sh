#!/usr/bin/env bash
# ==============================================================================
# Loan Settle Experts — Production VPS Deployment Script
# Public .in:  https://loansettlementexpert.in (Port 3005)
# Public .com: https://loansettlementexpert.com (Port 3005)
# Admin Panel: https://admin.loansettlementexpert.in (Port 3006)
# ==============================================================================
set -euo pipefail

APP_DIR="/var/www/loansettlementexpert"
ADMIN_DIR="${APP_DIR}/admin"
DATA_DIR="${APP_DIR}/data"
REPO_URL="https://github.com/naitik185700/lse.git"

echo "==================================================================="
echo "  LOAN SETTLE EXPERTS — VPS PRODUCTION DEPLOYMENT"
echo "  Public .in/.com: loansettlementexpert.in + .com (3005)"
echo "  Marketing LP:    web.loansettlementexpert.in (3005 -> /lp)"
echo "  Admin Portal:    admin.loansettlementexpert.in (3006)"
echo "==================================================================="

# 1. Update OS Packages & Prerequisites
echo -e "\n[1/7] Checking system packages and runtime..."
apt-get update -y
apt-get install -y git curl wget nginx tar gzip certbot python3-certbot-nginx openssl

# 2. Check Node.js >= 20
if ! command -v node &> /dev/null || [ "$(node -v | cut -d'.' -f1 | tr -d 'v')" -lt 20 ]; then
    echo "Installing Node.js 20 LTS via NodeSource..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt-get install -y nodejs
fi
echo "Node.js $(node -v) & npm $(npm -v) verified."

# 3. Check PM2
if ! command -v pm2 &> /dev/null; then
    echo "Installing PM2 process manager globally..."
    npm install -g pm2
fi

# 4. Clone or Pull Application from GitHub
echo -e "\n[2/7] Syncing repository in ${APP_DIR}..."
if [ -d "$APP_DIR/.git" ]; then
    echo "Updating existing repository..."
    cd "$APP_DIR"
    git fetch origin main
    git reset --hard origin/main
else
    echo "Cloning repository from GitHub ($REPO_URL)..."
    mkdir -p "$APP_DIR"
    git clone "$REPO_URL" "$APP_DIR"
    cd "$APP_DIR"
fi
mkdir -p "$DATA_DIR"

# Rollback backup of live store and Nginx configs before modifying anything
BACKUP_DIR="/var/backups/lse-deploy-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR"
if [ -f "${DATA_DIR}/lse-store.json" ]; then
    cp -f "${DATA_DIR}/lse-store.json" "${BACKUP_DIR}/lse-store.json"
    echo "Backed up lse-store.json -> ${BACKUP_DIR}/"
fi
cp -a /etc/nginx/sites-available/*.conf "${BACKUP_DIR}/" 2>/dev/null || true

# 5. Provision Production Environment Files if Missing
echo -e "\n[3/7] Checking .env.local and admin/.env.local secrets..."
CREATED_SECRETS=false
GENERATED_ADMIN_PASS=""
SHARED_REVAL_SECRET=""

if [ -f "${APP_DIR}/.env.local" ]; then
    SHARED_REVAL_SECRET=$(grep -E '^REVALIDATION_SECRET=' "${APP_DIR}/.env.local" | cut -d'=' -f2- || true)
fi
if [ -z "$SHARED_REVAL_SECRET" ] && [ -f "${ADMIN_DIR}/.env.local" ]; then
    SHARED_REVAL_SECRET=$(grep -E '^REVALIDATION_SECRET=' "${ADMIN_DIR}/.env.local" | cut -d'=' -f2- || true)
fi
if [ -z "$SHARED_REVAL_SECRET" ]; then
    SHARED_REVAL_SECRET=$(openssl rand -hex 32)
fi

if [ ! -f "${APP_DIR}/.env.local" ]; then
    cat > "${APP_DIR}/.env.local" << EOF
NEXT_PUBLIC_SITE_URL=https://loansettlementexpert.in
LSE_DATA_DIR=${DATA_DIR}
REVALIDATION_SECRET=${SHARED_REVAL_SECRET}
CRM_WEBHOOK_URL=
LEAD_WEBHOOK_URL=
EOF
    chmod 600 "${APP_DIR}/.env.local"
    CREATED_SECRETS=true
    echo "Created ${APP_DIR}/.env.local"
fi

if [ ! -f "${ADMIN_DIR}/.env.local" ]; then
    GENERATED_ADMIN_PASS="LseAdmin@$(openssl rand -hex 6)!"
    cat > "${ADMIN_DIR}/.env.local" << EOF
SESSION_SECRET=$(openssl rand -hex 32)
TOTP_ENCRYPTION_KEY=$(openssl rand -hex 32)
DOCUMENT_SIGNING_SECRET=$(openssl rand -hex 32)
REVALIDATION_SECRET=${SHARED_REVAL_SECRET}
ZOHO_WEBHOOK_SECRET=$(openssl rand -hex 24)
CRON_SECRET=$(openssl rand -hex 24)
PUBLIC_SITE_URL=http://127.0.0.1:3005
PUBLIC_COM_SITE_URL=http://127.0.0.1:3005
LSE_DATA_DIR=${DATA_DIR}
ADMIN_BOOTSTRAP_EMAIL=admin@loansettlementexpert.in
ADMIN_BOOTSTRAP_PASSWORD=${GENERATED_ADMIN_PASS}
OPENAI_API_KEY=
ENABLE_ZOHO_POLLER=false
EOF
    chmod 600 "${ADMIN_DIR}/.env.local"
    CREATED_SECRETS=true
    echo "Created ${ADMIN_DIR}/.env.local"
fi

# 6. Install Dependencies, Seed Admin & Build Both Apps
echo -e "\n[4/7] Installing dependencies and building public website..."
cd "$APP_DIR"
npm install
rm -rf "${APP_DIR}/.next"
CI=true npm run build || CI=true npm run build

echo -e "\n[5/7] Installing dependencies, seeding admin, and building Admin Control Center..."
cd "$ADMIN_DIR"
npm install
npm run seed:admin
rm -rf "${ADMIN_DIR}/.next"
CI=true npm run build || CI=true npm run build
cd "$APP_DIR"

# 7. PM2 Process Launch (Public :3005 + Admin :3006)
echo -e "\n[6/7] Starting/reloading PM2 processes..."
pm2 delete loan-settle-admin >/dev/null 2>&1 || true
pm2 startOrReload deploy/ecosystem.config.cjs --update-env
pm2 save
pm2 startup systemd -u root --hp /root || true

# Verify Admin app responds on 3006 with Loan Settle Experts branding (not another app)
sleep 2
if curl -fsS http://127.0.0.1:3006/login | grep -qi "Loan Settle Experts"; then
    echo "✓ Verified loan-settle-admin serving Loan Settle Experts on 127.0.0.1:3006"
else
    echo "⚠ Warning: 127.0.0.1:3006 check did not match Loan Settle Experts. Inspect: pm2 logs loan-settle-admin"
fi

# 8. Configure Nginx Reverse Proxy + Let's Encrypt SSL
echo -e "\n[7/7] Configuring Nginx for main site and admin.loansettlementexpert.in..."

# --- Public Site Nginx ---
PUBLIC_CONF="/etc/nginx/sites-available/loansettlementexpert.conf"
PUBLIC_ENABLED="/etc/nginx/sites-enabled/loansettlementexpert.conf"

if [ ! -f "/etc/letsencrypt/live/loansettlementexpert.in/fullchain.pem" ]; then
    cat > "$PUBLIC_CONF" << 'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name loansettlementexpert.in www.loansettlementexpert.in;

    client_max_body_size 25M;

    location / {
        proxy_pass http://127.0.0.1:3005;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF
    ln -sf "$PUBLIC_CONF" "$PUBLIC_ENABLED"
    nginx -t && systemctl reload nginx
    certbot --nginx -d loansettlementexpert.in -d www.loansettlementexpert.in --non-interactive --agree-tos --register-unsafely-without-email || true
fi

if [ -f "/etc/letsencrypt/live/loansettlementexpert.in/fullchain.pem" ]; then
    cp -f "${APP_DIR}/deploy/nginx-loansettlementexpert.conf" "$PUBLIC_CONF"
    ln -sf "$PUBLIC_CONF" "$PUBLIC_ENABLED"
fi

# --- Public .com Site Nginx (loansettlementexpert.com) ---
COM_CONF="/etc/nginx/sites-available/loansettlementexpert-com.conf"
COM_ENABLED="/etc/nginx/sites-enabled/loansettlementexpert-com.conf"

if [ ! -f "/etc/letsencrypt/live/loansettlementexpert.com/fullchain.pem" ]; then
    cat > "$COM_CONF" << 'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name loansettlementexpert.com www.loansettlementexpert.com;

    client_max_body_size 25M;

    location / {
        proxy_pass http://127.0.0.1:3005;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF
    ln -sf "$COM_CONF" "$COM_ENABLED"
    nginx -t && systemctl reload nginx
    certbot --nginx -d loansettlementexpert.com -d www.loansettlementexpert.com --non-interactive --agree-tos --register-unsafely-without-email || true
fi

if [ -f "/etc/letsencrypt/live/loansettlementexpert.com/fullchain.pem" ]; then
    cp -f "${APP_DIR}/deploy/nginx-loansettlementexpert-com.conf" "$COM_CONF"
    ln -sf "$COM_CONF" "$COM_ENABLED"
    echo "✓ SSL enabled for loansettlementexpert.com."
else
    echo "Notice: Ensure DNS A records for loansettlementexpert.com & www.loansettlementexpert.com point to this VPS, then run:"
    echo "  certbot --nginx -d loansettlementexpert.com -d www.loansettlementexpert.com && cp -f ${APP_DIR}/deploy/nginx-loansettlementexpert-com.conf ${COM_CONF} && nginx -t && systemctl reload nginx"
fi

# --- Admin Subdomain Nginx (admin.loansettlementexpert.in) ---
ADMIN_CONF="/etc/nginx/sites-available/admin-loansettlementexpert.conf"
ADMIN_ENABLED="/etc/nginx/sites-enabled/admin-loansettlementexpert.conf"

if [ ! -f "/etc/letsencrypt/live/admin.loansettlementexpert.in/fullchain.pem" ]; then
    cat > "$ADMIN_CONF" << 'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name admin.loansettlementexpert.in;

    client_max_body_size 25M;

    add_header X-Robots-Tag "noindex, nofollow, noarchive, nosnippet" always;

    location / {
        proxy_pass http://127.0.0.1:3006;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF
    ln -sf "$ADMIN_CONF" "$ADMIN_ENABLED"
    nginx -t && systemctl reload nginx
    certbot --nginx -d admin.loansettlementexpert.in --non-interactive --agree-tos --register-unsafely-without-email || true
fi

if [ -f "/etc/letsencrypt/live/admin.loansettlementexpert.in/fullchain.pem" ]; then
    cp -f "${APP_DIR}/deploy/nginx-admin-loansettlementexpert.conf" "$ADMIN_CONF"
    ln -sf "$ADMIN_CONF" "$ADMIN_ENABLED"
    echo "✓ SSL enabled for admin.loansettlementexpert.in."
else
    echo "Notice: Ensure A record for admin.loansettlementexpert.in points to this VPS, then run:"
    echo "  certbot --nginx -d admin.loansettlementexpert.in && cp -f ${APP_DIR}/deploy/nginx-admin-loansettlementexpert.conf ${ADMIN_CONF} && nginx -t && systemctl reload nginx"
fi

# --- Paid Marketing Landing Page Subdomain Nginx (web.loansettlementexpert.in) ---
LP_CONF="/etc/nginx/sites-available/web-loansettlementexpert.conf"
LP_ENABLED="/etc/nginx/sites-enabled/web-loansettlementexpert.conf"

if [ ! -f "/etc/letsencrypt/live/web.loansettlementexpert.in/fullchain.pem" ]; then
    cat > "$LP_CONF" << 'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name web.loansettlementexpert.in;

    client_max_body_size 10M;
    add_header X-Robots-Tag "noindex, nofollow" always;

    location = / {
        proxy_pass http://127.0.0.1:3005/lp$is_args$args;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host loansettlementexpert.in;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://127.0.0.1:3005;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host loansettlementexpert.in;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF
    ln -sf "$LP_CONF" "$LP_ENABLED"
    nginx -t && systemctl reload nginx
    certbot --nginx -d web.loansettlementexpert.in --non-interactive --agree-tos --register-unsafely-without-email || true
fi

if [ -f "/etc/letsencrypt/live/web.loansettlementexpert.in/fullchain.pem" ]; then
    cp -f "${APP_DIR}/deploy/nginx-lp-loansettlementexpert.conf" "$LP_CONF"
    ln -sf "$LP_CONF" "$LP_ENABLED"
    echo "✓ SSL enabled for web.loansettlementexpert.in."
else
    echo "Notice: Ensure A record for web.loansettlementexpert.in points to this VPS, then run:"
    echo "  certbot --nginx -d web.loansettlementexpert.in && cp -f ${APP_DIR}/deploy/nginx-lp-loansettlementexpert.conf ${LP_CONF} && nginx -t && systemctl reload nginx"
fi

nginx -t && systemctl reload nginx

echo -e "\n==================================================================="
echo "✓ DEPLOYMENT COMPLETED!"
echo "==================================================================="
echo "Public .in:  https://loansettlementexpert.in (Port 3005)"
echo "Public .com: https://loansettlementexpert.com (Port 3005)"
echo "Marketing LP: https://web.loansettlementexpert.in (Port 3005 -> /lp)"
echo "Admin Panel: https://admin.loansettlementexpert.in (Port 3006)"
echo "Backups:     ${BACKUP_DIR}"
if [ "$CREATED_SECRETS" = true ] && [ -n "$GENERATED_ADMIN_PASS" ]; then
    echo "-------------------------------------------------------------------"
    echo "INITIAL SUPER ADMIN BOOTSTRAP CREDENTIALS (save securely now!):"
    echo "  Email:    admin@loansettlementexpert.in"
    echo "  Password: ${GENERATED_ADMIN_PASS}"
    echo "  Note:     You will pair Google Authenticator (2FA) on first login."
fi
echo "===================================================================\n"
