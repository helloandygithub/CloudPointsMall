# 🧪 CloudPointsMall 测试和部署指南

## 📋 目录
- [本地测试](#本地测试)
- [生产环境部署](#生产环境部署)
- [测试清单](#测试清单)
- [故障排除](#故障排除)

---

## 🧪 本地测试

### 方式一：完整 Docker 环境测试 (推荐)

**适用场景**: 完全模拟生产环境，测试容器化部署

```bash
# 一键启动完整测试环境
./scripts/test-local.sh
```

**测试内容**:
- ✅ 所有服务容器化运行
- ✅ PostgreSQL + Redis 数据持久化
- ✅ Nginx 负载均衡
- ✅ 前后端完整交互
- ✅ WebSocket 实时通信

**访问地址**:
- 前端应用: http://localhost:3000
- 后端 API: http://localhost:3001  
- Nginx 入口: http://localhost:80
- 数据库管理: http://localhost:8080
- Redis 管理: http://localhost:8081

### 方式二：开发模式测试

**适用场景**: 开发调试，支持热重载

```bash
# 启动开发测试环境
./scripts/dev-test.sh
```

**测试内容**:
- ✅ 前端热重载 (修改代码自动刷新)
- ✅ 后端热重载 (修改代码自动重启)
- ✅ 实时调试和日志
- ✅ 数据库容器化运行

**访问地址**:
- 前端应用: http://localhost:3000 (热重载)
- 后端 API: http://localhost:3001 (热重载)
- 数据库管理: http://localhost:8080

### 手动测试步骤

如果你想手动控制测试过程：

```bash
# 1. 启动数据库服务
docker-compose up -d postgres redis

# 2. 安装依赖
cd server && npm install && cd ..
cd client && npm install && cd ..

# 3. 启动后端 (新终端)
cd server && npm run dev

# 4. 启动前端 (新终端)  
cd client && npm run dev

# 5. 访问测试
# 前端: http://localhost:3000
# 后端: http://localhost:3001
```

---

## 🚀 生产环境部署

### 前置要求

1. **安装 CloudBase CLI**
```bash
npm install -g @cloudbase/cli
```

2. **登录 CloudBase**
```bash
tcb login
```

3. **确认环境 ID**
```bash
# 确认你的 CloudBase 环境 ID
export CLOUDBASE_ENV_ID="yunshu-20251121-5gxvpzz4fc2a24d7"
```

### 一键部署 (推荐)

```bash
# 完整生产环境部署
./scripts/deploy-production.sh
```

**部署流程**:
1. 🔨 **构建阶段**: 编译前后端代码
2. 🗄️ **基础服务**: 部署 PostgreSQL + Redis
3. ⚙️ **应用服务**: 部署后端 API + 前端应用
4. 🌐 **CDN 配置**: 配置全球加速
5. 🔍 **验证测试**: 健康检查和性能测试

### 分步部署

如果需要分步控制部署过程：

```bash
# 1. 构建应用
cd server && npm run build && cd ..
cd client && npm run build && cd ..

# 2. 部署数据库服务
tcb run deploy --name postgres --src ./database --dockerfile Dockerfile.cloudbase
tcb run deploy --name redis --src ./redis --dockerfile Dockerfile.cloudbase

# 3. 部署应用服务
tcb run deploy --name backend --src ./server --dockerfile Dockerfile.cloudbase
tcb run deploy --name frontend --src ./client --dockerfile Dockerfile.cloudbase
tcb run deploy --name nginx --src ./nginx --dockerfile Dockerfile.cloudbase

# 4. 配置 CDN
./scripts/setup-cdn.sh
```

### 部署后验证

```bash
# 检查服务状态
tcb run list

# 检查服务日志
tcb run logs --name backend --lines 50

# 检查网站访问
curl -f https://yunshu-20251121-5gxvpzz4fc2a24d7-1356235803.tcloudbaseapp.com/health

# 检查 CDN 状态
tcb hosting cdn status
```

---

## ✅ 测试清单

### 功能测试

- [ ] **页面加载**
  - [ ] 首页正常加载
  - [ ] 积分商城页面
  - [ ] 活动专区页面
  - [ ] 用户中心页面
  - [ ] 管理后台页面

- [ ] **用户功能**
  - [ ] 用户注册
  - [ ] 用户登录
  - [ ] 个人信息修改
  - [ ] 积分查看

- [ ] **积分系统**
  - [ ] 积分商品浏览
  - [ ] 积分兑换
  - [ ] 积分记录查看
  - [ ] 订单管理

- [ ] **活动系统**
  - [ ] 活动列表展示
  - [ ] 活动参与
  - [ ] 活动状态更新
  - [ ] 实时同步测试

- [ ] **管理后台**
  - [ ] 管理员登录
  - [ ] 商品管理 (增删改查)
  - [ ] 活动管理 (增删改查)
  - [ ] 用户管理
  - [ ] 数据统计

- [ ] **实时功能**
  - [ ] WebSocket 连接
  - [ ] 活动状态实时更新
  - [ ] 管理后台操作实时同步到前端

### 性能测试

- [ ] **加载速度**
  - [ ] 首页加载时间 < 3秒
  - [ ] API 响应时间 < 500ms
  - [ ] 静态资源加载 < 1秒

- [ ] **CDN 效果** (生产环境)
  - [ ] CDN 缓存命中率 > 80%
  - [ ] 静态资源 CDN 加速
  - [ ] 全球访问速度

- [ ] **并发测试**
  - [ ] 多用户同时访问
  - [ ] 数据库连接池
  - [ ] Redis 缓存效果

### 兼容性测试

- [ ] **浏览器兼容**
  - [ ] Chrome (最新版)
  - [ ] Firefox (最新版)
  - [ ] Safari (最新版)
  - [ ] Edge (最新版)

- [ ] **设备兼容**
  - [ ] 桌面端 (1920x1080)
  - [ ] 平板端 (768x1024)
  - [ ] 手机端 (375x667)

---

## 🔧 故障排除

### 本地测试问题

**问题**: Docker 容器启动失败
```bash
# 解决方案
docker system prune -f  # 清理 Docker 资源
docker-compose down --volumes  # 清理数据卷
docker-compose up --build  # 重新构建启动
```

**问题**: 端口被占用
```bash
# 查看端口占用
lsof -i :3000
lsof -i :3001
lsof -i :5432

# 停止占用进程
kill -9 <PID>
```

**问题**: 数据库连接失败
```bash
# 检查数据库容器
docker-compose logs postgres

# 重启数据库
docker-compose restart postgres

# 检查连接
docker-compose exec postgres pg_isready -U cloudpoints
```

### 生产环境问题

**问题**: 服务部署失败
```bash
# 查看部署日志
tcb run logs --name <service-name> --lines 100

# 重新部署服务
tcb run deploy --name <service-name> --src ./<service-path>

# 检查服务状态
tcb run describe --name <service-name>
```

**问题**: CDN 配置问题
```bash
# 检查 CDN 状态
tcb hosting cdn status

# 刷新 CDN 缓存
tcb hosting cdn purge --url <url>

# 重新配置 CDN
./scripts/setup-cdn.sh
```

**问题**: 网站访问异常
```bash
# 检查域名解析
nslookup yunshu-20251121-5gxvpzz4fc2a24d7-1356235803.tcloudbaseapp.com

# 检查 HTTPS 证书
curl -I https://yunshu-20251121-5gxvpzz4fc2a24d7-1356235803.tcloudbaseapp.com

# 检查服务健康
curl https://yunshu-20251121-5gxvpzz4fc2a24d7-1356235803.tcloudbaseapp.com/health
```

### 常用调试命令

```bash
# 本地环境
docker-compose ps                    # 查看容器状态
docker-compose logs -f backend       # 查看实时日志
docker-compose exec backend bash     # 进入容器调试
docker-compose restart backend       # 重启服务

# 生产环境
tcb run list                         # 查看所有服务
tcb run logs --name backend --follow  # 查看实时日志
tcb run restart --name backend       # 重启服务
tcb run metrics --name backend       # 查看服务指标
```

---

## 📞 技术支持

如果遇到问题，请按以下顺序排查：

1. **查看日志**: 先查看相关服务的日志输出
2. **检查网络**: 确认服务间网络连接正常
3. **验证配置**: 检查环境变量和配置文件
4. **重启服务**: 尝试重启相关服务
5. **重新部署**: 如果问题持续，尝试重新部署

**联系方式**: 通过项目 Issues 或技术支持渠道获取帮助

---

**最后更新**: 2025年11月25日  
**维护团队**: CloudPointsMall 开发团队
