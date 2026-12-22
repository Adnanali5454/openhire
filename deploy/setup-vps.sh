#!/usr/bin/env bash
# ============================================================
# OpenHire — VPS Setup Script
# Ubuntu 22.04 LTS (DigitalOcean / Hetzner)
# ============================================================
# Usage:
#   chmod +x setup-vps.sh
#   sudo ./setup-vps.sh
#
# What this script does:
#   1. Updates system packages
#   2. Installs Node.js 20, Docker, Docker Compose
#   3. Installs Nginx + Certbot (SSL)
#   4. Installs PM2 for process management
#   5. Creates app directory structure
#   6. Sets up firewall (UFW)
#   7. Pulls and starts Docker services (Postgres, Redis, Ollama)
#   8. Downloads Llama 3.1 8B model into Ollama
# ============================================================

set -euo pipefail

# ── Colors ──────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log() { echo -e "${GREEN}[✓]${NC} $1"; }
warn() { echo -e "${YELLOW}[!]${NC} $1"; }
error() { echo -e "${RED}[✗]${NC} $1"; exit 1; }
section() { echo -e "\n${BLUE}══════════════════════════════════════${NC}"; echo -e "${BLUE}  $1${NC}"; echo -e "${BLUE}══════════════════════════════════════${NC}\n"; }

# ── Check root ───────────────────────────────────────────────
if [[ $EUID -ne 0 ]]; then
    error "This script must be run as root (sudo ./setup-vps.sh)"
fi

APP_DIR="/opt/openhire"
NODE_VERSION="20"

# ══════════════════════════════════════════════════════════════
section "1. System Update"
# ══════════════════════════════════════════════════════════════
apt-get update -y
apt-get upgrade -y
apt-get install -y \
    curl wget git unzip build-essential \
    apt-transport-https ca-certificates gnupg \
    software-properties-common ufw fail2ban
log "System packages updated"

# ══════════════════════════════════════════════════════════════
section "2. Node.js ${NODE_VERSION}"
# ══════════════════════════════════════════════════════════════
if ! command -v node &>/dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | bash -
    apt-get install -y nodejs
    log "Node.js $(node --version) installed"
else
    log "Node.js $(node --version) already installed"
fi

npm install -g pm2 tsx
log "PM2 and TSX installed globally"

# ══════════════════════════════════════════════════════════════
section "3. Docker & Docker Compose"
# ══════════════════════════════════════════════════════════════
if ! command -v docker &>/dev/null; then
    curl -fsSL https://get.docker.com | bash
    systemctl enable --now docker
    log "Docker $(docker --version) installed"
else
    log "Docker already installed"
fi

if ! command -v docker-compose &>/dev/null; then
    COMPOSE_VERSION="v2.24.6"
    curl -SL "https://github.com/docker/compose/releases/download/${COMPOSE_VERSION}/docker-compose-linux-x86_64" \
        -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
    log "Docker Compose ${COMPOSE_VERSION} installed"
else
    log "Docker Compose already installed"
fi

# ══════════════════════════════════════════════════════════════
section "4. Nginx & Certbot"
# ══════════════════════════════════════════════════════════════
apt-get install -y nginx certbot python3-certbot-nginx
systemctl enable --now nginx
log "Nginx installed and running"

# ══════════════════════════════════════════════════════════════
section "5. App Directory Structure"
# ══════════════════════════════════════════════════════════════
mkdir -p ${APP_DIR}/{uploads,logs,backups}
chmod 755 ${APP_DIR}/uploads
log "App directory created at ${APP_DIR}"

# ══════════════════════════════════════════════════════════════
section "6. Firewall (UFW)"
# ══════════════════════════════════════════════════════════════
ufw --force reset
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow 80/tcp
ufw allow 443/tcp
# Block direct access to app ports (go through nginx)
ufw deny 4000/tcp
ufw deny 3000/tcp
ufw deny 3001/tcp
# IMPORTANT: Never expose these ports publicly
ufw deny 5432/tcp   # Postgres
ufw deny 6379/tcp   # Redis
ufw deny 11434/tcp  # Ollama
ufw --force enable
log "Firewall configured"

# ══════════════════════════════════════════════════════════════
section "7. Fail2Ban (Brute Force Protection)"
# ══════════════════════════════════════════════════════════════
systemctl enable --now fail2ban
log "Fail2Ban enabled"

# ══════════════════════════════════════════════════════════════
section "8. Docker Services (Postgres + Redis + Ollama)"
# ══════════════════════════════════════════════════════════════
warn "Before starting Docker services, copy your .env files:"
warn "  cp /path/to/your/.env ${APP_DIR}/apps/backend/.env"
warn "Then run: cd ${APP_DIR} && docker-compose up -d postgres redis ollama"
warn ""
warn "To pull Llama 3.1 8B model (requires ~5GB disk, ~16GB RAM):"
warn "  docker exec openhire_ollama ollama pull llama3.1:8b"
warn ""
warn "Monitor model pull progress:"
warn "  docker logs -f openhire_ollama_init"

# ══════════════════════════════════════════════════════════════
section "9. Nginx Configuration"
# ══════════════════════════════════════════════════════════════
warn "Copy the nginx config and set up SSL:"
warn "  cp ${APP_DIR}/deploy/nginx.conf /etc/nginx/sites-available/openhire"
warn "  ln -sf /etc/nginx/sites-available/openhire /etc/nginx/sites-enabled/"
warn "  nginx -t && systemctl reload nginx"
warn ""
warn "Obtain SSL certificates (replace with your actual domain):"
warn "  certbot --nginx -d example.com -d www.example.com"
warn "  certbot --nginx -d api.example.com"
warn "  certbot --nginx -d admin.example.com"

# ══════════════════════════════════════════════════════════════
section "10. PM2 Process Management"
# ══════════════════════════════════════════════════════════════
warn "After deploying app code, start with PM2:"
warn "  cd ${APP_DIR}/apps/backend && pm2 start dist/index.js --name openhire-api"
warn "  cd ${APP_DIR}/apps/web && pm2 start npm --name openhire-web -- start"
warn "  cd ${APP_DIR}/apps/admin && pm2 start npm --name openhire-admin -- start -- -p 3001"
warn "  pm2 save && pm2 startup"

# ══════════════════════════════════════════════════════════════
section "Setup Complete"
# ══════════════════════════════════════════════════════════════
log "Server setup complete!"
log ""
log "Next steps:"
log "  1. Upload your OpenHire code to ${APP_DIR}"
log "  2. Copy and configure .env files"
log "  3. Run: cd ${APP_DIR} && docker-compose up -d"
log "  4. Run migrations: npm run db:migrate:prod --workspace=apps/backend"
log "  5. Set ADMIN_EMAIL and ADMIN_PASSWORD in apps/backend/.env: the first start creates that admin"
log "  6. Start app with PM2 (see instructions above)"
log "  7. Configure Nginx + SSL (see instructions above)"
log ""
warn "IMPORTANT: Minimum recommended VPS specs for Llama 3.1 8B:"
warn "  RAM: 16 GB"
warn "  CPU: 4 vCPUs"
warn "  Storage: 50 GB SSD"
warn "  OS: Ubuntu 22.04 LTS"
