# CloudPointsMall 生产环境部署指南

## 🚀 快速启动

### 前置要求
- Docker 20.10+
- Docker Compose 2.0+
- 至少 4GB 可用内存
- 至少 10GB 可用磁盘空间

### 一键启动
```bash
# 给启动脚本执行权限
chmod +x scripts/start-production.sh

# 启动生产环境
./scripts/start-production.sh
```

## 🏗️ 架构概览

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│     Nginx       │    │    Frontend     │    │    Backend      │
│   (反向代理)     │────│   (React App)   │────│   (Express)     │
│   Port: 80      │    │   Port: 3000    │    │   Port: 3001    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                                              │
         │              ┌─────────────────┐            │
         └──────────────│   PostgreSQL    │────────────┘
                        │   Port: 5432    │
                        └─────────────────┘
                                 │
                        ┌─────────────────┐
                        │     Redis       │
                        │   Port: 6379    │
                        └─────────────────┘
```

## 📱 访问地址

| 服务 | 地址 | 描述 |
|------|------|------|
| 前端应用 | http://localhost:3000 | 用户界面 |
| 后端 API | http://localhost:3001 | RESTful API |
| 数据库管理 | http://localhost:8080 | Adminer 数据库管理工具 |
| Nginx | http://localhost:80 | 反向代理入口 |

## 🔧 服务配置

### 数据库连接
- **主机**: localhost:5432
- **数据库**: cloudpoints_mall
- **用户名**: cloudpoints
- **密码**: cloudpoints_password_2024

### Redis 连接
- **主机**: localhost:6379
- **密码**: redis_password_2024

## 📊 监控和管理

### 查看服务状态
```bash
docker-compose -f docker-compose.prod.yml ps
```

### 查看实时日志
```bash
# 所有服务日志
docker-compose -f docker-compose.prod.yml logs -f

# 特定服务日志
docker-compose -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.prod.yml logs -f frontend
docker-compose -f docker-compose.prod.yml logs -f postgres
```

### 重启服务
```bash
# 重启所有服务
docker-compose -f docker-compose.prod.yml restart

# 重启特定服务
docker-compose -f docker-compose.prod.yml restart backend
```

### 停止服务
```bash
docker-compose -f docker-compose.prod.yml down
```

### 完全清理
```bash
# 停止并删除所有容器、网络、卷
docker-compose -f docker-compose.prod.yml down -v --remove-orphans

# 清理未使用的 Docker 资源
docker system prune -a -f
```

## 🔍 健康检查

### 自动健康检查
所有服务都配置了健康检查，可以通过以下命令查看：
```bash
docker-compose -f docker-compose.prod.yml ps
```

### 手动健康检查
```bash
# 检查后端 API
curl http://localhost:3001/health

# 检查前端应用
curl http://localhost:3000

# 检查数据库
docker-compose -f docker-compose.prod.yml exec postgres pg_isready -U cloudpoints -d cloudpoints_mall

# 检查 Redis
docker-compose -f docker-compose.prod.yml exec redis redis-cli ping
```

## 📈 性能优化

### 资源限制
在 `docker-compose.prod.yml` 中已配置了合理的资源限制：
- 每个服务的内存限制
- CPU 使用限制
- 健康检查间隔

### 缓存策略
- **Redis**: 用于缓存活动数据和会话
- **Nginx**: 静态文件缓存
- **PostgreSQL**: 查询结果缓存

## 🔒 安全配置

### 网络安全
- 所有服务运行在隔离的 Docker 网络中
- 只暴露必要的端口
- Nginx 配置了安全头

### 数据安全
- 数据库密码加密存储
- JWT Token 认证
- API 请求限流

## 🐛 故障排除

### 常见问题

#### 1. 端口被占用
```bash
# 查看端口占用
lsof -i :3000
lsof -i :3001
lsof -i :5432

# 停止占用端口的进程
kill -9 <PID>
```

#### 2. 数据库连接失败
```bash
# 检查数据库容器状态
docker-compose -f docker-compose.prod.yml logs postgres

# 重启数据库
docker-compose -f docker-compose.prod.yml restart postgres
```

#### 3. 内存不足
```bash
# 查看 Docker 资源使用
docker stats

# 清理未使用的镜像
docker image prune -a -f
```

#### 4. 构建失败
```bash
# 清理构建缓存
docker builder prune -a -f

# 重新构建
docker-compose -f docker-compose.prod.yml build --no-cache
```

## 📝 日志管理

### 日志位置
- **应用日志**: `server/logs/`
- **Nginx 日志**: 容器内 `/var/log/nginx/`
- **PostgreSQL 日志**: 容器内 `/var/log/postgresql/`

### 日志轮转
生产环境建议配置日志轮转：
```bash
# 创建 logrotate 配置
sudo nano /etc/logrotate.d/cloudpoints
```

## 🔄 数据备份

### 数据库备份
```bash
# 创建备份
docker-compose -f docker-compose.prod.yml exec postgres pg_dump -U cloudpoints cloudpoints_mall > backup.sql

# 恢复备份
docker-compose -f docker-compose.prod.yml exec -T postgres psql -U cloudpoints cloudpoints_mall < backup.sql
```

### 文件备份
```bash
# 备份上传文件
tar -czf uploads-backup.tar.gz server/uploads/

# 备份日志文件
tar -czf logs-backup.tar.gz server/logs/
```

## 🚀 扩展部署

### 水平扩展
```bash
# 扩展后端服务
docker-compose -f docker-compose.prod.yml up -d --scale backend=3

# 扩展前端服务
docker-compose -f docker-compose.prod.yml up -d --scale frontend=2
```

### 负载均衡
在 `nginx.conf` 中配置多个后端实例：
```nginx
upstream backend {
    server backend_1:3001;
    server backend_2:3001;
    server backend_3:3001;
}
```

## 📞 技术支持

如果遇到问题，请检查：
1. Docker 和 Docker Compose 版本
2. 系统资源使用情况
3. 网络连接状态
4. 服务日志输出

---

**🎉 恭喜！你的 CloudPointsMall 生产环境已经成功部署！**
