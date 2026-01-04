# EC2 部署指南

本指南介绍如何使用 EC2 + Docker Compose 方案部署应用，这是**成本最低**的部署方案（约 $10-12/月）。

## 📋 目录

- [架构概述](#架构概述)
- [成本分析](#成本分析)
- [前置要求](#前置要求)
- [EC2 实例设置](#ec2-实例设置)
- [GitHub Secrets 配置](#github-secrets-配置)
- [部署流程](#部署流程)
- [维护和监控](#维护和监控)
- [故障排查](#故障排查)

## 🏗️ 架构概述

```
┌─────────────────────────────────┐
│      EC2 t3.micro Instance       │
│  (1 vCPU, 1 GB RAM, 20 GB SSD)  │
│                                 │
│  ┌───────────────────────────┐  │
│  │   Docker Compose          │  │
│  │                           │  │
│  │  ┌────────┐  ┌─────────┐  │  │
│  │  │Backend │  │Frontend │  │  │
│  │  │:8080   │  │:80      │  │  │
│  │  └───┬────┘  └────┬────┘  │  │
│  │      │            │       │  │
│  │  ┌───▼────┐  ┌───▼────┐  │  │
│  │  │ MySQL  │  │ Redis  │  │  │
│  │  │ :3306  │  │ :6379  │  │  │
│  │  └────────┘  └────────┘  │  │
│  └───────────────────────────┘  │
└─────────────────────────────────┘
```

## 💰 成本分析

| 服务 | 配置 | 月度成本 |
|------|------|----------|
| **EC2 t3.micro** | 1 vCPU, 1 GB RAM | $7-8 |
| **EBS 存储** | 20 GB GP3 | $1.60 |
| **ECR** | 镜像存储（2GB） | $0.50 |
| **数据传输** | 出站流量（< 10 GB） | $0.90 |
| **总计** | | **$10-12/月** |

### 进一步优化

- **使用 Free Tier**：新账户前 12 个月，EC2 t2.micro 免费（750 小时/月）
- **使用 Spot 实例**：可节省 70-90%，但可能被中断
- **按需启动/停止**：非工作时间停止实例，可节省 50-70%

## ✅ 前置要求

1. **AWS 账户**
2. **EC2 实例**（t3.micro 或 t2.micro）
3. **安全组配置**（开放端口 22, 80, 8080）
4. **SSH 密钥对**
5. **GitHub Secrets 配置**

## 🖥️ EC2 实例设置

### 1. 创建 EC2 实例

```bash
# 使用 AWS CLI 创建实例（或通过 AWS Console）
aws ec2 run-instances \
  --image-id ami-0c55b159cbfafe1f0 \
  --instance-type t3.micro \
  --key-name your-key-pair \
  --security-group-ids sg-xxxxxxxxx \
  --subnet-id subnet-xxxxxxxxx \
  --user-data file://ec2-init.sh
```

### 2. 创建初始化脚本 `ec2-init.sh`

```bash
#!/bin/bash
# EC2 初始化脚本

# 更新系统
sudo apt-get update
sudo apt-get upgrade -y

# 安装 Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker ubuntu

# 安装 Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 创建应用目录
sudo mkdir -p /opt/user-management
sudo chown -R ubuntu:ubuntu /opt/user-management

# 安装必要的工具
sudo apt-get install -y git curl wget

# 配置自动启动（可选）
echo "@reboot cd /opt/user-management && docker-compose up -d" | crontab -
```

### 3. 配置安全组

开放以下端口：
- **22** (SSH)
- **80** (HTTP - Frontend)
- **8080** (Backend API)
- **3306** (MySQL - 可选，仅内部访问)
- **6379** (Redis - 可选，仅内部访问)

### 4. 连接到 EC2 实例

```bash
ssh -i your-key.pem ubuntu@your-ec2-ip
```

## 🔐 GitHub Secrets 配置

在 GitHub 仓库设置中添加以下 Secrets：

### 开发环境 (develop 分支)

| Secret 名称 | 说明 | 示例值 |
|------------|------|--------|
| `DEV_DEPLOY_METHOD` | 部署方法 | `ec2` |
| `DEV_EC2_HOST` | EC2 公网 IP 或域名 | `54.123.45.67` |
| `DEV_EC2_USER` | SSH 用户名 | `ubuntu` |
| `DEV_EC2_SSH_KEY` | SSH 私钥内容 | `-----BEGIN RSA PRIVATE KEY-----...` |
| `DEV_MYSQL_ROOT_PASSWORD` | MySQL root 密码 | `your-secure-password` |
| `DEV_DB_NAME` | 数据库名称 | `userdb` |
| `DEV_DB_USERNAME` | 数据库用户名 | `appuser` |
| `DEV_DB_PASSWORD` | 数据库密码 | `your-db-password` |
| `DEV_REDIS_PASSWORD` | Redis 密码 | `your-redis-password` |
| `DEV_JWT_SECRET` | JWT 密钥 | `your-jwt-secret-min-32-chars` |
| `DEV_API_BASE_URL` | API 基础 URL | `http://your-ec2-ip:8080/api` |
| `DEV_BACKEND_PORT` | Backend 端口 | `8080` |
| `DEV_FRONTEND_PORT` | Frontend 端口 | `80` |

### 生产环境 (main 分支)

| Secret 名称 | 说明 | 示例值 |
|------------|------|--------|
| `PROD_DEPLOY_METHOD` | 部署方法 | `ec2` |
| `PROD_EC2_HOST` | EC2 公网 IP 或域名 | `54.123.45.67` |
| `PROD_EC2_USER` | SSH 用户名 | `ubuntu` |
| `PROD_EC2_SSH_KEY` | SSH 私钥内容 | `-----BEGIN RSA PRIVATE KEY-----...` |
| `PROD_MYSQL_ROOT_PASSWORD` | MySQL root 密码 | `your-secure-password` |
| `PROD_DB_NAME` | 数据库名称 | `userdb` |
| `PROD_DB_USERNAME` | 数据库用户名 | `appuser` |
| `PROD_DB_PASSWORD` | 数据库密码 | `your-db-password` |
| `PROD_REDIS_PASSWORD` | Redis 密码 | `your-redis-password` |
| `PROD_JWT_SECRET` | JWT 密钥 | `your-jwt-secret-min-32-chars` |
| `PROD_API_BASE_URL` | API 基础 URL | `https://api.yourdomain.com/api` |
| `PROD_BACKEND_PORT` | Backend 端口 | `8080` |
| `PROD_FRONTEND_PORT` | Frontend 端口 | `80` |

### 如何获取 SSH 私钥

```bash
# 如果你有 .pem 文件
cat your-key.pem

# 复制整个内容（包括 -----BEGIN 和 -----END 行）
# 粘贴到 GitHub Secrets 的 DEV_EC2_SSH_KEY 或 PROD_EC2_SSH_KEY
```

## 🚀 部署流程

### 自动部署（推荐）

1. **推送到 develop 分支** → 自动部署到开发环境
2. **推送到 main 分支** → 自动部署到生产环境

GitHub Actions 会自动：
- 构建 Docker 镜像
- 推送到 GitHub Container Registry
- 通过 SSH 连接到 EC2
- 执行部署脚本
- 启动 Docker Compose 服务

### 手动部署

如果需要手动部署：

```bash
# 1. 连接到 EC2
ssh -i your-key.pem ubuntu@your-ec2-ip

# 2. 进入应用目录
cd /opt/user-management

# 3. 创建 .env 文件
cat > .env <<EOF
BACKEND_IMAGE=ghcr.io/your-org/your-repo/backend:latest
FRONTEND_IMAGE=ghcr.io/your-org/your-repo/frontend:latest
MYSQL_ROOT_PASSWORD=your-password
MYSQL_DATABASE=userdb
MYSQL_USER=appuser
MYSQL_PASSWORD=your-db-password
REDIS_PASSWORD=your-redis-password
JWT_SECRET=your-jwt-secret
API_BASE_URL=http://your-ec2-ip:8080/api
SPRING_PROFILES_ACTIVE=prod
BACKEND_PORT=8080
FRONTEND_PORT=80
EOF

# 4. 拉取最新镜像
docker pull ghcr.io/your-org/your-repo/backend:latest
docker pull ghcr.io/your-org/your-repo/frontend:latest

# 5. 启动服务
docker-compose -f docker-compose.prod.yml up -d

# 6. 查看日志
docker-compose -f docker-compose.prod.yml logs -f
```

## 🔧 维护和监控

### 查看服务状态

```bash
cd /opt/user-management
docker-compose -f docker-compose.prod.yml ps
```

### 查看日志

```bash
# 所有服务日志
docker-compose -f docker-compose.prod.yml logs -f

# 特定服务日志
docker-compose -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.prod.yml logs -f frontend
```

### 重启服务

```bash
# 重启所有服务
docker-compose -f docker-compose.prod.yml restart

# 重启特定服务
docker-compose -f docker-compose.prod.yml restart backend
```

### 更新应用

```bash
# 拉取最新镜像
docker pull ghcr.io/your-org/your-repo/backend:latest
docker pull ghcr.io/your-org/your-repo/frontend:latest

# 重新部署
docker-compose -f docker-compose.prod.yml up -d
```

### 备份数据库

```bash
# 创建备份
docker exec prod-mysql mysqldump -u root -p$MYSQL_ROOT_PASSWORD userdb > backup-$(date +%Y%m%d).sql

# 恢复备份
docker exec -i prod-mysql mysql -u root -p$MYSQL_ROOT_PASSWORD userdb < backup-20240101.sql
```

## 🐛 故障排查

### 服务无法启动

```bash
# 检查 Docker 状态
sudo systemctl status docker

# 检查容器状态
docker ps -a

# 查看错误日志
docker-compose -f docker-compose.prod.yml logs
```

### 端口被占用

```bash
# 检查端口占用
sudo netstat -tulpn | grep :8080
sudo netstat -tulpn | grep :80

# 停止占用端口的进程
sudo kill -9 <PID>
```

### 磁盘空间不足

```bash
# 检查磁盘使用
df -h

# 清理未使用的 Docker 资源
docker system prune -a
```

### 内存不足

```bash
# 检查内存使用
free -h

# 如果内存不足，考虑升级到 t3.small (2 GB RAM)
```

## 📊 监控建议

### 基础监控

- **CloudWatch**：监控 EC2 实例的 CPU、内存、网络
- **Docker 日志**：使用 `docker-compose logs` 查看应用日志
- **健康检查**：访问 `http://your-ec2-ip:8080/actuator/health`

### 告警设置

在 AWS CloudWatch 中设置告警：
- CPU 使用率 > 80%
- 内存使用率 > 90%
- 磁盘使用率 > 85%

## 🔒 安全建议

1. **使用强密码**：为 MySQL、Redis、JWT 使用强密码
2. **限制 SSH 访问**：只允许特定 IP 访问 SSH
3. **定期更新**：保持系统和 Docker 镜像更新
4. **使用 HTTPS**：生产环境建议使用 Nginx 反向代理 + Let's Encrypt
5. **备份数据**：定期备份数据库

## 📝 下一步

- [ ] 设置 EC2 实例
- [ ] 配置 GitHub Secrets
- [ ] 测试部署流程
- [ ] 配置监控和告警
- [ ] 设置自动备份

## 💡 提示

- 开发环境可以使用 Free Tier 的 t2.micro（前 12 个月免费）
- 生产环境建议使用 t3.small（2 vCPU, 2 GB RAM）以获得更好的性能
- 考虑使用 AWS Systems Manager Session Manager 替代 SSH，更安全

