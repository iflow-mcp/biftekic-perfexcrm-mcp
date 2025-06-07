# PerfexMCP Deployment Guide

This comprehensive guide covers the complete deployment process for PerfexMCP, from initial setup to production deployment and ongoing maintenance. It includes multiple deployment scenarios, configuration options, and best practices for different environments.

## Overview

PerfexMCP is a Model Context Protocol (MCP) server that provides comprehensive integration with PerfexCRM. This guide covers deployment options ranging from development setups to enterprise production environments.

---

## Table of Contents

1. [Prerequisites and Requirements](#prerequisites-and-requirements)
2. [Quick Start Deployment](#quick-start-deployment)
3. [Development Environment Setup](#development-environment-setup)
4. [Staging Environment Deployment](#staging-environment-deployment)
5. [Production Deployment](#production-deployment)
6. [Docker Deployment](#docker-deployment)
7. [Cloud Provider Deployments](#cloud-provider-deployments)
8. [Configuration Management](#configuration-management)
9. [Security Configuration](#security-configuration)
10. [Monitoring and Logging Setup](#monitoring-and-logging-setup)
11. [Backup and Recovery Setup](#backup-and-recovery-setup)
12. [Scaling and Load Balancing](#scaling-and-load-balancing)
13. [Maintenance and Updates](#maintenance-and-updates)
14. [Troubleshooting Deployment Issues](#troubleshooting-deployment-issues)

---

## Prerequisites and Requirements

### System Requirements

#### Minimum Requirements
```
Operating System: Linux (Ubuntu 20.04+), macOS 10.15+, Windows 10+
Node.js: Version 18.0 or higher
Memory: 2GB RAM
Storage: 10GB available space
Network: Reliable internet connection for API access
```

#### Recommended Requirements
```
Operating System: Linux (Ubuntu 22.04 LTS)
Node.js: Version 20.0 LTS
Memory: 8GB RAM
CPU: 4 cores
Storage: 50GB SSD storage
Network: High-speed internet with low latency
```

#### Production Requirements
```
Operating System: Linux (Ubuntu 22.04 LTS) or RHEL 8+
Node.js: Version 20.0 LTS
Memory: 16GB+ RAM
CPU: 8+ cores
Storage: 100GB+ SSD storage with RAID
Network: Redundant network connections
Load Balancer: For high availability
Database: External Redis for caching
Monitoring: Comprehensive monitoring solution
```

### Software Dependencies

#### Core Dependencies
```bash
# Node.js and npm
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Git for version control
sudo apt-get install -y git

# Build tools
sudo apt-get install -y build-essential

# Process manager (PM2)
npm install -g pm2
```

#### Optional Dependencies
```bash
# Redis for caching (recommended for production)
sudo apt-get install -y redis-server

# Nginx for reverse proxy
sudo apt-get install -y nginx

# SSL certificate tools
sudo apt-get install -y certbot python3-certbot-nginx

# Monitoring tools
sudo apt-get install -y htop iotop nethogs
```

### PerfexCRM Prerequisites

#### PerfexCRM Configuration
```
PerfexCRM Version: 3.0 or higher
API Access: Enabled in PerfexCRM settings
API Token: Generated with appropriate permissions
SSL Certificate: Required for production (HTTPS only)
```

#### Required Permissions
```
The API token must have access to:
- Customers (read, write)
- Projects (read, write)
- Tasks (read, write)
- Invoices (read, write)
- Staff (read)
- Custom fields (read, write)
```

---

## Quick Start Deployment

### Local Development Setup (5 minutes)

#### 1. Clone and Install
```bash
# Clone the repository
git clone https://github.com/your-org/perfexMCP.git
cd perfexMCP

# Install dependencies
npm install

# Build the project
npm run build
```

#### 2. Configuration
```bash
# Copy example environment file
cp .env.example .env

# Edit configuration
nano .env
```

**Basic .env configuration:**
```env
PERFEX_API_BASE_URL=https://your-perfex-instance.com
PERFEX_API_TOKEN=your_api_token_here
PERFEX_LOG_LEVEL=info
PERFEX_PORT=3000
```

#### 3. Start the Server
```bash
# Start in development mode
npm run dev

# Or start in production mode
npm start
```

#### 4. Verify Installation
```bash
# Test the health endpoint
curl http://localhost:3000/health

# Expected response:
# {"status":"healthy","timestamp":"2024-01-25T15:30:00.000Z"}
```

### Claude Desktop Integration

#### 1. Update Claude Desktop Configuration
```json
{
  "mcpServers": {
    "perfex": {
      "command": "node",
      "args": ["/path/to/perfexMCP/dist/index.js"],
      "env": {
        "PERFEX_API_BASE_URL": "https://your-perfex-instance.com",
        "PERFEX_API_TOKEN": "your_api_token_here",
        "PERFEX_LOG_LEVEL": "info"
      }
    }
  }
}
```

#### 2. Restart Claude Desktop
```bash
# On macOS
pkill "Claude" && open -a "Claude"

# On Windows
taskkill /f /im "Claude.exe" && start "" "Claude.exe"

# On Linux
pkill claude && claude &
```

---

## Development Environment Setup

### Full Development Environment

#### 1. Repository Setup
```bash
# Fork and clone
git clone https://github.com/your-username/perfexMCP.git
cd perfexMCP

# Set up upstream remote
git remote add upstream https://github.com/original-org/perfexMCP.git

# Install all dependencies including dev dependencies
npm install

# Set up pre-commit hooks
npm run prepare
```

#### 2. Development Configuration
```bash
# Create development environment file
cp .env.development.example .env.development

# Configure for development
cat > .env.development << EOF
PERFEX_API_BASE_URL=https://dev.your-perfex-instance.com
PERFEX_API_TOKEN=dev_api_token_here
PERFEX_LOG_LEVEL=debug
PERFEX_API_TIMEOUT=10000
PERFEX_API_RETRY_ATTEMPTS=1
PERFEX_CACHE_TTL=60000
PERFEX_ENABLE_METRICS=true
PERFEX_ENABLE_PERFORMANCE_MONITORING=true
PERFEX_ENABLE_REQUEST_LOGGING=true
NODE_ENV=development
EOF
```

#### 3. Development Tools Setup
```bash
# Install development tools globally
npm install -g typescript ts-node nodemon eslint prettier

# Set up VS Code workspace
mkdir .vscode
cat > .vscode/settings.json << EOF
{
  "typescript.preferences.importModuleSpecifier": "relative",
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  }
}
EOF
```

#### 4. Testing Environment
```bash
# Set up test database/environment
cp .env.test.example .env.test

# Configure test environment
cat > .env.test << EOF
PERFEX_API_BASE_URL=https://test.your-perfex-instance.com
PERFEX_API_TOKEN=test_api_token_here
PERFEX_LOG_LEVEL=warn
NODE_ENV=test
EOF

# Run tests to verify setup
npm test
npm run test:integration
npm run test:e2e
```

---

## Staging Environment Deployment

### Staging Environment Setup

#### 1. Server Preparation
```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 process manager
npm install -g pm2

# Create deployment user
sudo useradd -m -s /bin/bash perfexmcp
sudo usermod -aG sudo perfexmcp

# Set up directory structure
sudo mkdir -p /opt/perfexmcp
sudo chown perfexmcp:perfexmcp /opt/perfexmcp
```

#### 2. Application Deployment
```bash
# Switch to deployment user
sudo su - perfexmcp

# Clone repository
cd /opt/perfexmcp
git clone https://github.com/your-org/perfexMCP.git app
cd app

# Install dependencies
npm ci --only=production

# Build application
npm run build

# Create environment configuration
cat > .env << EOF
PERFEX_API_BASE_URL=https://staging.your-perfex-instance.com
PERFEX_API_TOKEN=staging_api_token_here
PERFEX_LOG_LEVEL=info
PERFEX_PORT=3000
PERFEX_API_TIMEOUT=30000
PERFEX_API_RETRY_ATTEMPTS=3
PERFEX_CACHE_TTL=300000
PERFEX_ENABLE_METRICS=true
PERFEX_ENABLE_PERFORMANCE_MONITORING=true
NODE_ENV=production
EOF
```

#### 3. Process Management with PM2
```bash
# Create PM2 ecosystem file
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'perfexmcp-staging',
    script: 'dist/index.js',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env_production: {
      NODE_ENV: 'production'
    }
  }]
};
EOF

# Create logs directory
mkdir -p logs

# Start application with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

#### 4. Reverse Proxy Setup (Nginx)
```bash
# Install and configure Nginx
sudo apt-get install -y nginx

# Create Nginx configuration
sudo cat > /etc/nginx/sites-available/perfexmcp-staging << EOF
server {
    listen 80;
    server_name staging-mcp.your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_connect_timeout 30s;
        proxy_send_timeout 30s;
        proxy_read_timeout 30s;
    }
    
    location /health {
        proxy_pass http://localhost:3000/health;
        access_log off;
    }
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/perfexmcp-staging /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 5. SSL Certificate Setup
```bash
# Install Certbot
sudo apt-get install -y certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d staging-mcp.your-domain.com

# Verify auto-renewal
sudo certbot renew --dry-run
```

---

## Production Deployment

### Production Environment Architecture

#### High-Availability Setup
```
Load Balancer (Nginx/HAProxy)
    ↓
Application Servers (2+ instances)
    ↓
Database/Cache Layer (Redis Cluster)
    ↓
External Services (PerfexCRM API)
```

### Multi-Server Production Deployment

#### 1. Load Balancer Setup
```bash
# Install HAProxy
sudo apt-get install -y haproxy

# Configure HAProxy
sudo cat > /etc/haproxy/haproxy.cfg << EOF
global
    daemon
    maxconn 4096
    log stdout local0

defaults
    mode http
    timeout connect 5000ms
    timeout client 50000ms
    timeout server 50000ms
    option httplog
    log global

frontend perfexmcp_frontend
    bind *:80
    bind *:443 ssl crt /etc/ssl/certs/perfexmcp.pem
    redirect scheme https if !{ ssl_fc }
    default_backend perfexmcp_backend

backend perfexmcp_backend
    balance roundrobin
    option httpchk GET /health
    server app1 10.0.1.10:3000 check
    server app2 10.0.1.11:3000 check
    server app3 10.0.1.12:3000 check
EOF

# Start HAProxy
sudo systemctl enable haproxy
sudo systemctl start haproxy
```

#### 2. Application Server Setup (Repeat for each server)
```bash
# Server preparation
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs redis-server
npm install -g pm2

# Application deployment
sudo useradd -m -s /bin/bash perfexmcp
sudo mkdir -p /opt/perfexmcp
sudo chown perfexmcp:perfexmcp /opt/perfexmcp

# Deploy application
sudo su - perfexmcp
cd /opt/perfexmcp
git clone https://github.com/your-org/perfexMCP.git app
cd app
npm ci --only=production
npm run build
```

#### 3. Production Configuration
```bash
# Create production environment file
cat > /opt/perfexmcp/app/.env << EOF
# PerfexCRM Configuration
PERFEX_API_BASE_URL=https://your-perfex-instance.com
PERFEX_API_TOKEN=production_api_token_here

# Server Configuration
PERFEX_PORT=3000
PERFEX_LOG_LEVEL=info
NODE_ENV=production

# Performance Configuration
PERFEX_API_TIMEOUT=30000
PERFEX_API_RETRY_ATTEMPTS=3
PERFEX_CACHE_TTL=300000
PERFEX_RATE_LIMIT_REQUESTS=1000
PERFEX_RATE_LIMIT_WINDOW=60000

# Redis Configuration
REDIS_HOST=redis.internal.domain.com
REDIS_PORT=6379
REDIS_PASSWORD=secure_redis_password
REDIS_DB=0

# Monitoring Configuration
PERFEX_ENABLE_METRICS=true
PERFEX_ENABLE_PERFORMANCE_MONITORING=true
PERFEX_METRICS_PORT=9090

# Security Configuration
PERFEX_CORS_ORIGINS=https://your-domain.com,https://claude.ai
PERFEX_SECURITY_HEADERS=true
PERFEX_RATE_LIMITING=true
EOF
```

#### 4. Production PM2 Configuration
```bash
# Create production ecosystem file
cat > /opt/perfexmcp/app/ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'perfexmcp-prod',
    script: 'dist/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production'
    },
    error_file: '/var/log/perfexmcp/err.log',
    out_file: '/var/log/perfexmcp/out.log',
    log_file: '/var/log/perfexmcp/combined.log',
    time: true,
    autorestart: true,
    watch: false,
    max_memory_restart: '2G',
    min_uptime: '10s',
    max_restarts: 5,
    kill_timeout: 5000,
    listen_timeout: 8000,
    shutdown_with_message: true
  }]
};
EOF

# Create log directory
sudo mkdir -p /var/log/perfexmcp
sudo chown perfexmcp:perfexmcp /var/log/perfexmcp

# Start production application
cd /opt/perfexmcp/app
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

#### 5. Redis Cluster Setup
```bash
# Install Redis on dedicated servers
sudo apt-get install -y redis-server

# Configure Redis for production
sudo cat > /etc/redis/redis.conf << EOF
bind 0.0.0.0
protected-mode yes
port 6379
tcp-backlog 511
timeout 0
tcp-keepalive 300
daemonize yes
supervised no
pidfile /var/run/redis/redis-server.pid
loglevel notice
logfile /var/log/redis/redis-server.log
databases 16
save 900 1
save 300 10
save 60 10000
stop-writes-on-bgsave-error yes
rdbcompression yes
rdbchecksum yes
dbfilename dump.rdb
dir /var/lib/redis
maxmemory 2gb
maxmemory-policy allkeys-lru
requirepass secure_redis_password
EOF

# Start Redis
sudo systemctl enable redis-server
sudo systemctl start redis-server
```

---

## Docker Deployment

### Docker Setup

#### 1. Dockerfile
```dockerfile
# Multi-stage build for optimized production image
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy source code
COPY . .

# Build application
RUN npm run build

# Production stage
FROM node:20-alpine AS production

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create app user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S perfexmcp -u 1001

# Set working directory
WORKDIR /app

# Copy built application from builder stage
COPY --from=builder --chown=perfexmcp:nodejs /app/dist ./dist
COPY --from=builder --chown=perfexmcp:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=perfexmcp:nodejs /app/package*.json ./

# Set user
USER perfexmcp

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) }).on('error', () => process.exit(1))"

# Start application
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/index.js"]
```

#### 2. Docker Compose for Development
```yaml
version: '3.8'

services:
  perfexmcp:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - PERFEX_API_BASE_URL=${PERFEX_API_BASE_URL}
      - PERFEX_API_TOKEN=${PERFEX_API_TOKEN}
      - PERFEX_LOG_LEVEL=debug
      - REDIS_HOST=redis
    depends_on:
      - redis
    volumes:
      - ./src:/app/src
      - ./package*.json:/app/
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped

volumes:
  redis_data:
```

#### 3. Production Docker Compose
```yaml
version: '3.8'

services:
  perfexmcp:
    image: your-registry.com/perfexmcp:latest
    deploy:
      replicas: 3
      restart_policy:
        condition: on-failure
        delay: 5s
        max_attempts: 3
      resources:
        limits:
          memory: 2G
          cpus: '1.0'
    environment:
      - NODE_ENV=production
      - PERFEX_API_BASE_URL=${PERFEX_API_BASE_URL}
      - PERFEX_API_TOKEN=${PERFEX_API_TOKEN}
      - REDIS_HOST=redis
      - REDIS_PASSWORD=${REDIS_PASSWORD}
    networks:
      - app-network
    depends_on:
      - redis

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    networks:
      - app-network
    deploy:
      restart_policy:
        condition: on-failure

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/ssl/certs
    networks:
      - app-network
    depends_on:
      - perfexmcp

networks:
  app-network:
    driver: overlay

volumes:
  redis_data:
```

#### 4. Build and Deploy
```bash
# Build Docker image
docker build -t perfexmcp:latest .

# Tag for registry
docker tag perfexmcp:latest your-registry.com/perfexmcp:latest

# Push to registry
docker push your-registry.com/perfexmcp:latest

# Deploy with Docker Compose
docker-compose -f docker-compose.prod.yml up -d

# Scale services
docker-compose -f docker-compose.prod.yml up -d --scale perfexmcp=5
```

---

## Cloud Provider Deployments

### AWS Deployment

#### 1. AWS ECS with Fargate
```json
{
  "family": "perfexmcp",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "1024",
  "memory": "2048",
  "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
  "taskRoleArn": "arn:aws:iam::account:role/ecsTaskRole",
  "containerDefinitions": [
    {
      "name": "perfexmcp",
      "image": "your-account.dkr.ecr.region.amazonaws.com/perfexmcp:latest",
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        }
      ],
      "secrets": [
        {
          "name": "PERFEX_API_TOKEN",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:perfex-api-token"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/perfexmcp",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      },
      "healthCheck": {
        "command": [
          "CMD-SHELL",
          "curl -f http://localhost:3000/health || exit 1"
        ],
        "interval": 30,
        "timeout": 5,
        "retries": 3,
        "startPeriod": 60
      }
    }
  ]
}
```

#### 2. Application Load Balancer Configuration
```yaml
# ALB Target Group
TargetGroup:
  Type: AWS::ElasticLoadBalancingV2::TargetGroup
  Properties:
    Name: perfexmcp-tg
    Port: 3000
    Protocol: HTTP
    TargetType: ip
    VpcId: !Ref VPC
    HealthCheckPath: /health
    HealthCheckProtocol: HTTP
    HealthCheckIntervalSeconds: 30
    HealthyThresholdCount: 2
    UnhealthyThresholdCount: 5

# ALB Listener
Listener:
  Type: AWS::ElasticLoadBalancingV2::Listener
  Properties:
    DefaultActions:
      - Type: forward
        TargetGroupArn: !Ref TargetGroup
    LoadBalancerArn: !Ref LoadBalancer
    Port: 443
    Protocol: HTTPS
    Certificates:
      - CertificateArn: !Ref SSLCertificate
```

### Google Cloud Platform Deployment

#### 1. Cloud Run Deployment
```yaml
apiVersion: serving.knative.dev/v1
kind: Service
metadata:
  name: perfexmcp
  annotations:
    run.googleapis.com/ingress: all
spec:
  template:
    metadata:
      annotations:
        autoscaling.knative.dev/maxScale: "10"
        autoscaling.knative.dev/minScale: "2"
        run.googleapis.com/cpu-throttling: "false"
        run.googleapis.com/memory: "2Gi"
        run.googleapis.com/cpu: "1000m"
    spec:
      containerConcurrency: 100
      containers:
      - image: gcr.io/your-project/perfexmcp:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: production
        - name: PERFEX_API_BASE_URL
          value: https://your-perfex-instance.com
        - name: PERFEX_API_TOKEN
          valueFrom:
            secretKeyRef:
              name: perfex-secrets
              key: api-token
        resources:
          limits:
            memory: "2Gi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 30
```

#### 2. Deploy to Cloud Run
```bash
# Build and push to Container Registry
gcloud builds submit --tag gcr.io/your-project/perfexmcp

# Deploy to Cloud Run
gcloud run deploy perfexmcp \
  --image gcr.io/your-project/perfexmcp:latest \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 2Gi \
  --cpu 1 \
  --max-instances 10 \
  --min-instances 2
```

### Azure Deployment

#### 1. Azure Container Instances
```json
{
  "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
  "contentVersion": "1.0.0.0",
  "resources": [
    {
      "type": "Microsoft.ContainerInstance/containerGroups",
      "apiVersion": "2019-12-01",
      "name": "perfexmcp",
      "location": "[resourceGroup().location]",
      "properties": {
        "containers": [
          {
            "name": "perfexmcp",
            "properties": {
              "image": "youracr.azurecr.io/perfexmcp:latest",
              "resources": {
                "requests": {
                  "cpu": 1,
                  "memoryInGb": 2
                }
              },
              "ports": [
                {
                  "port": 3000,
                  "protocol": "TCP"
                }
              ],
              "environmentVariables": [
                {
                  "name": "NODE_ENV",
                  "value": "production"
                },
                {
                  "name": "PERFEX_API_BASE_URL",
                  "value": "https://your-perfex-instance.com"
                }
              ]
            }
          }
        ],
        "osType": "Linux",
        "ipAddress": {
          "type": "Public",
          "ports": [
            {
              "protocol": "tcp",
              "port": 3000
            }
          ]
        }
      }
    }
  ]
}
```

---

## Configuration Management

### Environment-Specific Configuration

#### 1. Configuration Schema
```typescript
interface PerfexMCPConfig {
  // Core Configuration
  perfex: {
    apiBaseUrl: string;
    apiToken: string;
    timeout: number;
    retryAttempts: number;
  };
  
  // Server Configuration
  server: {
    port: number;
    host: string;
    cors: {
      origins: string[];
      credentials: boolean;
    };
  };
  
  // Cache Configuration
  cache: {
    redis: {
      host: string;
      port: number;
      password?: string;
      db: number;
    };
    ttl: number;
    maxMemory: string;
  };
  
  // Monitoring Configuration
  monitoring: {
    enabled: boolean;
    metricsPort: number;
    healthCheckInterval: number;
  };
  
  // Security Configuration
  security: {
    rateLimiting: {
      enabled: boolean;
      requests: number;
      window: number;
    };
    headers: boolean;
    cors: boolean;
  };
}
```

#### 2. Configuration Validation
```typescript
import Joi from 'joi';

const configSchema = Joi.object({
  perfex: Joi.object({
    apiBaseUrl: Joi.string().uri().required(),
    apiToken: Joi.string().min(32).required(),
    timeout: Joi.number().min(1000).max(60000).default(30000),
    retryAttempts: Joi.number().min(0).max(5).default(3)
  }).required(),
  
  server: Joi.object({
    port: Joi.number().min(1024).max(65535).default(3000),
    host: Joi.string().default('0.0.0.0'),
    cors: Joi.object({
      origins: Joi.array().items(Joi.string().uri()).default(['*']),
      credentials: Joi.boolean().default(false)
    })
  }).required(),
  
  cache: Joi.object({
    redis: Joi.object({
      host: Joi.string().default('localhost'),
      port: Joi.number().min(1).max(65535).default(6379),
      password: Joi.string().optional(),
      db: Joi.number().min(0).max(15).default(0)
    }),
    ttl: Joi.number().min(60).default(300),
    maxMemory: Joi.string().default('512mb')
  }).required()
});

export function validateConfig(config: any): PerfexMCPConfig {
  const { error, value } = configSchema.validate(config);
  if (error) {
    throw new Error(`Configuration validation failed: ${error.message}`);
  }
  return value;
}
```

### Secrets Management

#### 1. AWS Secrets Manager Integration
```typescript
import { SecretsManagerClient, GetSecretValueCommand } from "@aws-sdk/client-secrets-manager";

export async function getSecrets(): Promise<{[key: string]: string}> {
  const client = new SecretsManagerClient({ region: process.env.AWS_REGION });
  
  try {
    const command = new GetSecretValueCommand({
      SecretId: "perfexmcp/production"
    });
    
    const response = await client.send(command);
    return JSON.parse(response.SecretString || '{}');
  } catch (error) {
    console.error('Failed to retrieve secrets:', error);
    throw error;
  }
}
```

#### 2. Azure Key Vault Integration
```typescript
import { SecretClient } from "@azure/keyvault-secrets";
import { DefaultAzureCredential } from "@azure/identity";

export async function getAzureSecrets(): Promise<{[key: string]: string}> {
  const credential = new DefaultAzureCredential();
  const client = new SecretClient(
    `https://${process.env.AZURE_KEY_VAULT_NAME}.vault.azure.net/`,
    credential
  );
  
  const secrets: {[key: string]: string} = {};
  
  try {
    const perfexToken = await client.getSecret("perfex-api-token");
    const redisPassword = await client.getSecret("redis-password");
    
    secrets.PERFEX_API_TOKEN = perfexToken.value || '';
    secrets.REDIS_PASSWORD = redisPassword.value || '';
    
    return secrets;
  } catch (error) {
    console.error('Failed to retrieve Azure secrets:', error);
    throw error;
  }
}
```

---

## Security Configuration

### SSL/TLS Configuration

#### 1. Nginx SSL Configuration
```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    # SSL Configuration
    ssl_certificate /etc/ssl/certs/your-domain.crt;
    ssl_certificate_key /etc/ssl/private/your-domain.key;
    
    # SSL Security
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    
    # Security Headers
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload";
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Referrer-Policy "strict-origin-when-cross-origin";
    
    # OCSP Stapling
    ssl_stapling on;
    ssl_stapling_verify on;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

#### 2. Application Security Headers
```typescript
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

// Security middleware configuration
export const securityMiddleware = [
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    }
  }),
  
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // limit each IP to 1000 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
  })
];
```

### API Security

#### 1. API Key Validation
```typescript
export function validateApiKey(req: Request, res: Response, next: NextFunction) {
  const apiKey = req.headers['x-api-key'] || req.headers['authorization'];
  
  if (!apiKey) {
    return res.status(401).json({
      success: false,
      error: 'API key required',
      error_code: 'API_KEY_MISSING'
    });
  }
  
  // Validate API key format and permissions
  if (!isValidApiKey(apiKey)) {
    return res.status(401).json({
      success: false,
      error: 'Invalid API key',
      error_code: 'API_KEY_INVALID'
    });
  }
  
  next();
}
```

#### 2. Input Validation and Sanitization
```typescript
import { body, param, query, validationResult } from 'express-validator';
import DOMPurify from 'isomorphic-dompurify';

// Input validation rules
export const customerValidation = [
  body('company')
    .isLength({ min: 1, max: 200 })
    .withMessage('Company name must be between 1 and 200 characters')
    .customSanitizer((value) => DOMPurify.sanitize(value)),
    
  body('email')
    .isEmail()
    .withMessage('Valid email address required')
    .normalizeEmail(),
    
  body('phone')
    .optional()
    .isMobilePhone('any')
    .withMessage('Valid phone number required'),
    
  (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        error_code: 'VALIDATION_ERROR',
        details: { errors: errors.array() }
      });
    }
    next();
  }
];
```

---

## Monitoring and Logging Setup

### Application Monitoring

#### 1. Prometheus Metrics
```typescript
import promClient from 'prom-client';

// Create metrics registry
const register = new promClient.Registry();

// Default metrics
promClient.collectDefaultMetrics({ register });

// Custom metrics
export const httpRequestDuration = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.5, 1, 2, 5]
});

export const perfexApiCalls = new promClient.Counter({
  name: 'perfex_api_calls_total',
  help: 'Total number of Perfex API calls',
  labelNames: ['method', 'endpoint', 'status']
});

export const cacheHits = new promClient.Counter({
  name: 'cache_hits_total',
  help: 'Total number of cache hits',
  labelNames: ['cache_type', 'key_prefix']
});

register.registerMetric(httpRequestDuration);
register.registerMetric(perfexApiCalls);
register.registerMetric(cacheHits);

// Metrics endpoint
export function metricsHandler(req: Request, res: Response) {
  res.set('Content-Type', register.contentType);
  res.end(register.metrics());
}
```

#### 2. Structured Logging
```typescript
import winston from 'winston';

// Configure logger
export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: {
    service: 'perfexmcp',
    version: process.env.npm_package_version || '1.0.0'
  },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

// Request logging middleware
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info({
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      requestId: req.get('X-Request-ID')
    });
  });
  
  next();
}
```

### External Monitoring Integration

#### 1. Grafana Dashboard Configuration
```json
{
  "dashboard": {
    "title": "PerfexMCP Monitoring",
    "panels": [
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_request_duration_seconds_count[5m])",
            "legendFormat": "Requests/sec"
          }
        ]
      },
      {
        "title": "Response Time",
        "type": "graph", 
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))",
            "legendFormat": "95th percentile"
          }
        ]
      },
      {
        "title": "Error Rate",
        "type": "singlestat",
        "targets": [
          {
            "expr": "rate(http_request_duration_seconds_count{status_code=~\"5..\"}[5m]) / rate(http_request_duration_seconds_count[5m])",
            "legendFormat": "Error rate"
          }
        ]
      }
    ]
  }
}
```

#### 2. Alertmanager Configuration
```yaml
global:
  smtp_smarthost: 'localhost:587'
  smtp_from: 'alerts@your-domain.com'

route:
  group_by: ['alertname']
  group_wait: 10s
  group_interval: 10s
  repeat_interval: 1h
  receiver: 'web.hook'

receivers:
- name: 'web.hook'
  email_configs:
  - to: 'admin@your-domain.com'
    subject: 'PerfexMCP Alert: {{ .GroupLabels.alertname }}'
    body: |
      {{ range .Alerts }}
      Alert: {{ .Annotations.summary }}
      Description: {{ .Annotations.description }}
      {{ end }}
  slack_configs:
  - api_url: 'YOUR_SLACK_WEBHOOK_URL'
    channel: '#alerts'
    title: 'PerfexMCP Alert'
    text: '{{ range .Alerts }}{{ .Annotations.summary }}{{ end }}'
```

---

## Backup and Recovery Setup

### Automated Backup Strategy

#### 1. Application Data Backup
```bash
#!/bin/bash
# backup-perfexmcp.sh

# Configuration
BACKUP_DIR="/opt/backups/perfexmcp"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=30

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Backup application configuration
tar -czf "$BACKUP_DIR/config_$DATE.tar.gz" \
  /opt/perfexmcp/app/.env \
  /opt/perfexmcp/app/ecosystem.config.js \
  /etc/nginx/sites-available/perfexmcp

# Backup logs
tar -czf "$BACKUP_DIR/logs_$DATE.tar.gz" \
  /var/log/perfexmcp/ \
  /var/log/nginx/

# Backup Redis data (if local)
if systemctl is-active --quiet redis-server; then
  redis-cli BGSAVE
  cp /var/lib/redis/dump.rdb "$BACKUP_DIR/redis_$DATE.rdb"
fi

# Remove old backups
find "$BACKUP_DIR" -name "*.tar.gz" -mtime +$RETENTION_DAYS -delete
find "$BACKUP_DIR" -name "*.rdb" -mtime +$RETENTION_DAYS -delete

# Upload to cloud storage (AWS S3 example)
aws s3 sync "$BACKUP_DIR" s3://your-backup-bucket/perfexmcp/ \
  --delete \
  --storage-class STANDARD_IA

echo "Backup completed: $DATE"
```

#### 2. Database Backup (Redis)
```bash
#!/bin/bash
# backup-redis.sh

REDIS_HOST=${REDIS_HOST:-localhost}
REDIS_PORT=${REDIS_PORT:-6379}
REDIS_PASSWORD=${REDIS_PASSWORD:-}
BACKUP_DIR="/opt/backups/redis"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p "$BACKUP_DIR"

# Create Redis backup
if [ -n "$REDIS_PASSWORD" ]; then
  redis-cli -h "$REDIS_HOST" -p "$REDIS_PORT" -a "$REDIS_PASSWORD" BGSAVE
else
  redis-cli -h "$REDIS_HOST" -p "$REDIS_PORT" BGSAVE
fi

# Wait for backup to complete
while [ $(redis-cli -h "$REDIS_HOST" -p "$REDIS_PORT" LASTSAVE) -eq $(redis-cli -h "$REDIS_HOST" -p "$REDIS_PORT" LASTSAVE) ]; do
  sleep 1
done

# Copy backup file
scp redis@$REDIS_HOST:/var/lib/redis/dump.rdb "$BACKUP_DIR/dump_$DATE.rdb"

# Compress backup
gzip "$BACKUP_DIR/dump_$DATE.rdb"

# Upload to cloud storage
aws s3 cp "$BACKUP_DIR/dump_$DATE.rdb.gz" \
  s3://your-backup-bucket/redis/dump_$DATE.rdb.gz

echo "Redis backup completed: $DATE"
```

### Disaster Recovery Procedures

#### 1. Full System Recovery
```bash
#!/bin/bash
# disaster-recovery.sh

# Configuration
BACKUP_DATE=${1:-latest}
BACKUP_BUCKET="your-backup-bucket"
RECOVERY_DIR="/opt/recovery"

echo "Starting disaster recovery for date: $BACKUP_DATE"

# Create recovery directory
mkdir -p "$RECOVERY_DIR"

# Download backups from cloud storage
aws s3 sync s3://$BACKUP_BUCKET/perfexmcp/ "$RECOVERY_DIR/perfexmcp/"
aws s3 sync s3://$BACKUP_BUCKET/redis/ "$RECOVERY_DIR/redis/"

# Stop services
systemctl stop nginx
pm2 stop all
systemctl stop redis-server

# Restore Redis data
systemctl stop redis-server
rm -f /var/lib/redis/dump.rdb
gunzip -c "$RECOVERY_DIR/redis/dump_$BACKUP_DATE.rdb.gz" > /var/lib/redis/dump.rdb
chown redis:redis /var/lib/redis/dump.rdb
systemctl start redis-server

# Restore application configuration
tar -xzf "$RECOVERY_DIR/perfexmcp/config_$BACKUP_DATE.tar.gz" -C /

# Restore application code (if needed)
cd /opt/perfexmcp
git fetch --all
git reset --hard origin/main
npm ci --only=production
npm run build

# Start services
pm2 start ecosystem.config.js
systemctl start nginx

# Verify recovery
sleep 30
curl -f http://localhost:3000/health || echo "Recovery verification failed"

echo "Disaster recovery completed"
```

#### 2. Point-in-Time Recovery
```bash
#!/bin/bash
# point-in-time-recovery.sh

RECOVERY_TIME=$1
BACKUP_DIR="/opt/backups"

if [ -z "$RECOVERY_TIME" ]; then
  echo "Usage: $0 <YYYY-MM-DD_HH:MM:SS>"
  exit 1
fi

# Find closest backup before recovery time
CLOSEST_BACKUP=$(find "$BACKUP_DIR" -name "dump_*.rdb.gz" | \
  awk -F'dump_|.rdb.gz' '{print $2}' | \
  awk -v target="$RECOVERY_TIME" '$1 <= target {print $1}' | \
  sort | tail -1)

if [ -z "$CLOSEST_BACKUP" ]; then
  echo "No backup found before recovery time"
  exit 1
fi

echo "Using backup: $CLOSEST_BACKUP"

# Restore from closest backup
./disaster-recovery.sh "$CLOSEST_BACKUP"

echo "Point-in-time recovery completed"
```

---

## Scaling and Load Balancing

### Horizontal Scaling

#### 1. Load Balancer Configuration (HAProxy)
```haproxy
global
    daemon
    maxconn 4096
    log stdout local0
    stats socket /var/run/haproxy/admin.sock mode 660 level admin
    stats timeout 30s

defaults
    mode http
    timeout connect 5000ms
    timeout client 50000ms
    timeout server 50000ms
    option httplog
    option dontlognull
    log global
    retries 3

frontend perfexmcp_frontend
    bind *:80
    bind *:443 ssl crt /etc/ssl/certs/perfexmcp.pem
    
    # Redirect HTTP to HTTPS
    redirect scheme https if !{ ssl_fc }
    
    # Health check endpoint (no auth required)
    acl health_check path_beg /health
    use_backend health_backend if health_check
    
    # Rate limiting
    stick-table type ip size 100k expire 30s store http_req_rate(10s)
    http-request track-sc0 src
    http-request deny if { sc_http_req_rate(0) gt 100 }
    
    default_backend perfexmcp_backend

backend health_backend
    option httpchk GET /health
    server health_check 127.0.0.1:3000 check

backend perfexmcp_backend
    balance roundrobin
    option httpchk GET /health
    
    # Application servers
    server app1 10.0.1.10:3000 check weight 100 maxconn 100
    server app2 10.0.1.11:3000 check weight 100 maxconn 100
    server app3 10.0.1.12:3000 check weight 100 maxconn 100
    
    # Health check configuration
    timeout check 5000ms
    
listen stats
    bind *:8080
    stats enable
    stats uri /stats
    stats refresh 30s
    stats admin if TRUE
```

#### 2. Auto-scaling with PM2 Cluster Mode
```javascript
// ecosystem.config.js for auto-scaling
module.exports = {
  apps: [{
    name: 'perfexmcp',
    script: 'dist/index.js',
    instances: 'max', // Use all CPU cores
    exec_mode: 'cluster',
    
    // Auto-scaling configuration
    min_uptime: '10s',
    max_restarts: 5,
    autorestart: true,
    
    // Memory-based scaling
    max_memory_restart: '2G',
    
    // CPU-based scaling
    node_args: '--max-old-space-size=2048',
    
    // Environment configuration
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    
    // Graceful shutdown
    kill_timeout: 5000,
    listen_timeout: 8000,
    shutdown_with_message: true,
    
    // Instance configuration
    instance_var: 'INSTANCE_ID',
    
    // Logging
    log_file: '/var/log/perfexmcp/combined.log',
    out_file: '/var/log/perfexmcp/out.log',
    error_file: '/var/log/perfexmcp/err.log',
    time: true
  }]
};
```

### Vertical Scaling

#### 1. Resource Optimization
```bash
#!/bin/bash
# optimize-resources.sh

# Get current system specs
CPU_CORES=$(nproc)
TOTAL_RAM=$(free -m | awk 'NR==2{printf "%.0f", $2/1024}')

echo "System specs: $CPU_CORES cores, ${TOTAL_RAM}GB RAM"

# Calculate optimal Node.js settings
NODE_MAX_OLD_SPACE=$((TOTAL_RAM * 1024 * 70 / 100)) # 70% of RAM
PM2_INSTANCES=$((CPU_CORES))

echo "Recommended settings:"
echo "NODE_OPTIONS='--max-old-space-size=$NODE_MAX_OLD_SPACE'"
echo "PM2_INSTANCES=$PM2_INSTANCES"

# Update PM2 configuration
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'perfexmcp',
    script: 'dist/index.js',
    instances: $PM2_INSTANCES,
    exec_mode: 'cluster',
    node_args: '--max-old-space-size=$NODE_MAX_OLD_SPACE',
    max_memory_restart: '${TOTAL_RAM}G'
  }]
};
EOF

# Restart with new configuration
pm2 reload ecosystem.config.js

echo "Resource optimization completed"
```

#### 2. Performance Tuning
```bash
#!/bin/bash
# performance-tuning.sh

# System-level optimizations
echo "Applying system-level optimizations..."

# Increase file descriptor limits
echo "* soft nofile 65536" >> /etc/security/limits.conf
echo "* hard nofile 65536" >> /etc/security/limits.conf

# TCP optimizations
cat >> /etc/sysctl.conf << EOF
# Network performance tuning
net.core.somaxconn = 65536
net.core.netdev_max_backlog = 5000
net.ipv4.tcp_max_syn_backlog = 65536
net.ipv4.tcp_fin_timeout = 30
net.ipv4.tcp_keepalive_time = 1200
net.ipv4.tcp_tw_reuse = 1
EOF

# Apply sysctl changes
sysctl -p

# Node.js specific optimizations
export UV_THREADPOOL_SIZE=$(($(nproc) * 2))

echo "Performance tuning completed"
```

---

## Maintenance and Updates

### Update Strategy

#### 1. Rolling Updates
```bash
#!/bin/bash
# rolling-update.sh

NEW_VERSION=$1
SERVERS=("10.0.1.10" "10.0.1.11" "10.0.1.12")

if [ -z "$NEW_VERSION" ]; then
  echo "Usage: $0 <version>"
  exit 1
fi

echo "Starting rolling update to version $NEW_VERSION"

for server in "${SERVERS[@]}"; do
  echo "Updating server: $server"
  
  # Update application on server
  ssh perfexmcp@$server << EOF
    cd /opt/perfexmcp/app
    git fetch origin
    git checkout $NEW_VERSION
    npm ci --only=production
    npm run build
    pm2 reload ecosystem.config.js --wait-ready
EOF
  
  # Wait for health check
  sleep 30
  
  # Verify server health
  if curl -f "http://$server:3000/health"; then
    echo "Server $server updated successfully"
  else
    echo "Server $server update failed, rolling back"
    
    # Rollback
    ssh perfexmcp@$server << EOF
      cd /opt/perfexmcp/app
      git checkout main
      npm ci --only=production
      npm run build
      pm2 reload ecosystem.config.js --wait-ready
EOF
    exit 1
  fi
done

echo "Rolling update completed successfully"
```

#### 2. Blue-Green Deployment
```bash
#!/bin/bash
# blue-green-deploy.sh

NEW_VERSION=$1
CURRENT_ENV=$(curl -s http://localhost/env 2>/dev/null || echo "blue")

if [ "$CURRENT_ENV" = "blue" ]; then
  TARGET_ENV="green"
  TARGET_PORT=3001
else
  TARGET_ENV="blue"
  TARGET_PORT=3000
fi

echo "Deploying $NEW_VERSION to $TARGET_ENV environment"

# Deploy to target environment
docker-compose -f docker-compose.$TARGET_ENV.yml down
docker build -t perfexmcp:$NEW_VERSION .
docker tag perfexmcp:$NEW_VERSION perfexmcp:$TARGET_ENV
docker-compose -f docker-compose.$TARGET_ENV.yml up -d

# Wait for deployment
sleep 60

# Health check
if curl -f "http://localhost:$TARGET_PORT/health"; then
  echo "Deployment successful, switching traffic"
  
  # Update load balancer
  sed -i "s/backend_port = .*/backend_port = $TARGET_PORT/" /etc/haproxy/haproxy.cfg
  systemctl reload haproxy
  
  # Update environment marker
  echo "$TARGET_ENV" > /var/www/html/env
  
  echo "Traffic switched to $TARGET_ENV environment"
else
  echo "Deployment failed, keeping current environment"
  docker-compose -f docker-compose.$TARGET_ENV.yml down
  exit 1
fi
```

### Maintenance Windows

#### 1. Scheduled Maintenance
```bash
#!/bin/bash
# scheduled-maintenance.sh

MAINTENANCE_START=$(date)
echo "Starting scheduled maintenance: $MAINTENANCE_START"

# Enable maintenance mode
curl -X POST http://localhost:3000/admin/maintenance/enable

# Update system packages
apt update && apt upgrade -y

# Update Node.js if needed
NODE_CURRENT=$(node --version)
NODE_LATEST=$(curl -s https://nodejs.org/dist/index.json | jq -r '.[0].version')

if [ "$NODE_CURRENT" != "$NODE_LATEST" ]; then
  echo "Updating Node.js from $NODE_CURRENT to $NODE_LATEST"
  curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
  apt-get install -y nodejs
fi

# Update application dependencies
cd /opt/perfexmcp/app
npm audit fix
npm update

# Rebuild application
npm run build

# Restart services
pm2 reload ecosystem.config.js

# Run health checks
npm run test:health

# Disable maintenance mode
curl -X POST http://localhost:3000/admin/maintenance/disable

MAINTENANCE_END=$(date)
echo "Maintenance completed: $MAINTENANCE_END"
```

#### 2. Emergency Patches
```bash
#!/bin/bash
# emergency-patch.sh

PATCH_VERSION=$1
ROLLBACK_POINT=$(pm2 jlist | jq -r '.[0].pm2_env.version')

echo "Applying emergency patch: $PATCH_VERSION"
echo "Rollback point: $ROLLBACK_POINT"

# Create emergency backup
pm2 dump

# Apply patch
cd /opt/perfexmcp/app
git fetch origin
git checkout $PATCH_VERSION

# Quick build and restart
npm ci --only=production
npm run build
pm2 reload ecosystem.config.js --wait-ready

# Verify patch
sleep 30
if curl -f http://localhost:3000/health; then
  echo "Emergency patch applied successfully"
  pm2 save
else
  echo "Emergency patch failed, rolling back"
  git checkout $ROLLBACK_POINT
  npm ci --only=production
  npm run build
  pm2 reload ecosystem.config.js --wait-ready
  exit 1
fi
```

---

## Troubleshooting Deployment Issues

### Common Deployment Problems

#### 1. Port Already in Use
```bash
# Check what's using the port
sudo netstat -tlnp | grep :3000
sudo lsof -i :3000

# Kill process using the port
sudo kill -9 $(lsof -t -i:3000)

# Or change the port in configuration
export PERFEX_PORT=3001
```

#### 2. Permission Issues
```bash
# Fix file permissions
sudo chown -R perfexmcp:perfexmcp /opt/perfexmcp
sudo chmod -R 755 /opt/perfexmcp

# Fix PM2 permissions
sudo chown -R perfexmcp:perfexmcp /home/perfexmcp/.pm2

# Fix log permissions
sudo chown -R perfexmcp:perfexmcp /var/log/perfexmcp
sudo chmod -R 644 /var/log/perfexmcp
```

#### 3. Memory Issues
```bash
# Check memory usage
free -h
ps aux --sort=-%mem | head -20

# Increase swap if needed
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# Optimize Node.js memory usage
export NODE_OPTIONS="--max-old-space-size=2048"
```

#### 4. SSL Certificate Issues
```bash
# Check certificate validity
openssl x509 -in /etc/ssl/certs/perfexmcp.crt -text -noout

# Renew Let's Encrypt certificate
sudo certbot renew --dry-run
sudo certbot renew

# Check certificate chain
openssl s509 -in /etc/ssl/certs/perfexmcp.crt -text -noout | grep -A 2 "Issuer"
```

### Deployment Validation

#### 1. Health Check Script
```bash
#!/bin/bash
# deployment-validation.sh

DEPLOYMENT_HOST=${1:-localhost}
DEPLOYMENT_PORT=${2:-3000}

echo "Validating deployment on $DEPLOYMENT_HOST:$DEPLOYMENT_PORT"

# Basic health check
echo "Testing health endpoint..."
if curl -f "http://$DEPLOYMENT_HOST:$DEPLOYMENT_PORT/health"; then
  echo "✓ Health check passed"
else
  echo "✗ Health check failed"
  exit 1
fi

# API functionality test
echo "Testing API functionality..."
if curl -f "http://$DEPLOYMENT_HOST:$DEPLOYMENT_PORT/api/ping"; then
  echo "✓ API test passed"
else
  echo "✗ API test failed"
  exit 1
fi

# Load test
echo "Running basic load test..."
ab -n 100 -c 10 "http://$DEPLOYMENT_HOST:$DEPLOYMENT_PORT/health" > /tmp/loadtest.txt
if grep -q "Failed requests: 0" /tmp/loadtest.txt; then
  echo "✓ Load test passed"
else
  echo "✗ Load test failed"
  cat /tmp/loadtest.txt
  exit 1
fi

echo "Deployment validation completed successfully"
```

#### 2. Smoke Tests
```bash
#!/bin/bash
# smoke-tests.sh

BASE_URL=${1:-http://localhost:3000}

echo "Running smoke tests against $BASE_URL"

# Test 1: Health endpoint
echo "Test 1: Health endpoint"
response=$(curl -s "$BASE_URL/health")
if echo "$response" | grep -q '"status":"healthy"'; then
  echo "✓ Health endpoint working"
else
  echo "✗ Health endpoint failed: $response"
  exit 1
fi

# Test 2: Metrics endpoint
echo "Test 2: Metrics endpoint"
if curl -s "$BASE_URL/metrics" | grep -q "http_request_duration_seconds"; then
  echo "✓ Metrics endpoint working"
else
  echo "✗ Metrics endpoint failed"
  exit 1
fi

# Test 3: CORS headers
echo "Test 3: CORS headers"
if curl -s -I "$BASE_URL/health" | grep -q "Access-Control-Allow"; then
  echo "✓ CORS headers present"
else
  echo "✓ CORS headers not present (may be intentional)"
fi

# Test 4: Security headers
echo "Test 4: Security headers"
headers=$(curl -s -I "$BASE_URL/health")
if echo "$headers" | grep -q "X-Frame-Options"; then
  echo "✓ Security headers present"
else
  echo "⚠ Security headers missing"
fi

echo "Smoke tests completed"
```

---

## Conclusion

This comprehensive deployment guide covers all aspects of deploying PerfexMCP from development to enterprise production environments. Following these procedures ensures a secure, scalable, and maintainable deployment.

### Key Deployment Principles

1. **Environment Consistency**: Use identical configurations across all environments
2. **Security First**: Implement security measures from the beginning
3. **Monitoring**: Comprehensive monitoring and alerting from day one
4. **Automation**: Automate deployment, backup, and maintenance procedures
5. **Documentation**: Maintain detailed deployment and operational documentation

### Next Steps

After successful deployment:

1. Set up comprehensive monitoring and alerting
2. Implement automated backup and recovery procedures
3. Plan for capacity scaling based on usage patterns
4. Establish regular maintenance windows and update procedures
5. Train team members on operational procedures

### Support and Resources

- **Documentation**: Refer to the comprehensive documentation in the `/docs` directory
- **Monitoring**: Use the built-in health checks and metrics endpoints
- **Troubleshooting**: Follow the troubleshooting guide for common issues
- **Community**: Engage with the community for support and best practices

This deployment guide provides the foundation for running PerfexMCP successfully in any environment, from development to enterprise production deployments.