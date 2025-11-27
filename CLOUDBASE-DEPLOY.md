# 🚀 CloudPointsMall CloudBase Git 部署指南

## 📋 推荐方案：通过 Git 仓库部署

### 🎯 为什么选择 Git 仓库部署？

1. ✅ **自动化 CI/CD**: 代码推送自动触发部署
2. ✅ **版本管理**: 可以回滚到任意版本  
3. ✅ **团队协作**: 支持多人开发部署
4. ✅ **配置管理**: 使用 `cloudbaserc.json` 统一管理
5. ✅ **Docker 支持**: 完美支持容器化架构

---

## 🔧 部署步骤

### 第一步：准备 Git 仓库

```bash
# 1. 运行准备脚本
./scripts/setup-git-deploy.sh

# 2. 提交代码
git add .
git commit -m "Prepare for CloudBase deployment"

# 3. 推送到远程仓库 (GitHub/GitLab/Gitee)
git remote add origin <your-git-repo-url>
git push -u origin main
```

### 第二步：在 CloudBase 控制台配置

1. **选择部署方式**
   - 点击 "**通过 Git 仓库部署**"

2. **配置 Git 仓库**
   ```
   仓库地址: https://github.com/your-username/cloudpoints-mall
   分支: main
   构建配置: 自动检测 (cloudbaserc.json)
   ```

3. **环境变量配置**
   在控制台设置以下环境变量：
   ```bash
   NODE_ENV=production
   DATABASE_URL=postgresql://cloudpoints:cloudpoints_password_2024@postgres:5432/cloudpoints_mall
   REDIS_URL=redis://:redis_password_2024@redis:6379
   JWT_SECRET=cloudbase_jwt_secret_2024
   CORS_ORIGIN=https://yunshu-20251121-5gxvpzz4fc2a24d7-1356235803.tcloudbaseapp.com
   ```

4. **确认部署配置**
   - 检查 `cloudbaserc.json` 配置
   - 确认服务依赖关系
   - 启动部署

### 第三步：部署流程

CloudBase 会自动执行以下步骤：

1. **🔄 拉取代码**: 从 Git 仓库拉取最新代码
2. **🔨 构建镜像**: 根据 Dockerfile 构建各服务镜像
3. **📊 部署数据库**: 先部署 PostgreSQL 和 Redis
4. **⚙️ 部署应用**: 部署后端 API 和前端应用
5. **🔀 配置负载均衡**: 部署 Nginx 负载均衡
6. **🌐 配置 CDN**: 自动配置 CDN 加速
7. **💊 健康检查**: 验证所有服务状态

---

## 📊 服务部署顺序

我们的 `cloudbaserc.json` 配置了正确的服务依赖关系：

```
1. postgres (数据库) 
   ↓
2. redis (缓存)
   ↓  
3. backend (后端 API) - 依赖 postgres + redis
   ↓
4. frontend (前端应用) - 依赖 backend
   ↓
5. nginx (负载均衡) - 依赖 frontend + backend
```

---

## 🔍 部署监控

### 查看部署状态
```bash
# 安装 CloudBase CLI (如果还没安装)
npm install -g @cloudbase/cli

# 登录
tcb login

# 查看服务状态
tcb run list --envId yunshu-20251121-5gxvpzz4fc2a24d7

# 查看部署日志
tcb run logs --name backend --envId yunshu-20251121-5gxvpzz4fc2a24d7
```

### 在控制台监控
- 服务状态监控
- 资源使用情况
- 部署日志查看
- 错误告警

---

## 🚀 自动化部署

### Git Hooks 自动部署

每次推送代码到 `main` 分支时，CloudBase 会自动：

1. **检测变更**: 检测哪些服务需要重新部署
2. **增量部署**: 只重新部署有变更的服务
3. **滚动更新**: 零停机时间更新
4. **回滚机制**: 部署失败自动回滚

### 部署触发条件
```bash
# 触发自动部署
git add .
git commit -m "Update feature"
git push origin main

# CloudBase 会自动开始部署流程
```

---

## 📱 部署后访问

部署成功后，你可以访问：

- **主站**: https://yunshu-20251121-5gxvpzz4fc2a24d7-1356235803.tcloudbaseapp.com
- **CDN 加速**: https://cdn-yunshu-20251121-5gxvpzz4fc2a24d7.tcloudbaseapp.com
- **管理后台**: https://yunshu-20251121-5gxvpzz4fc2a24d7-1356235803.tcloudbaseapp.com/admin

---

## 🔧 常见问题

### Q1: 部署失败怎么办？

**A**: 查看部署日志
```bash
# 查看具体服务的部署日志
tcb run logs --name <service-name> --lines 100 --envId yunshu-20251121-5gxvpzz4fc2a24d7

# 常见问题：
# 1. Docker 镜像构建失败 - 检查 Dockerfile
# 2. 环境变量配置错误 - 检查控制台环境变量设置
# 3. 服务依赖问题 - 检查 dependsOn 配置
```

### Q2: 如何更新单个服务？

**A**: 推送代码变更
```bash
# 修改特定服务代码后
git add .
git commit -m "Update backend API"
git push origin main

# CloudBase 会智能检测并只更新变更的服务
```

### Q3: 如何回滚到之前版本？

**A**: 使用 Git 回滚
```bash
# 回滚到之前的提交
git revert <commit-hash>
git push origin main

# 或者回滚到特定版本
git reset --hard <commit-hash>
git push --force origin main
```

### Q4: 如何扩容服务？

**A**: 修改 `cloudbaserc.json`
```json
{
  "name": "backend",
  "minReplicas": 2,  // 最小副本数
  "maxReplicas": 10  // 最大副本数
}
```

---

## 📈 性能优化建议

### 1. 镜像优化
- 使用多阶段构建减小镜像大小
- 合理设置 `.dockerignore`
- 使用 Alpine 基础镜像

### 2. 资源配置
- 根据实际负载调整 CPU/内存
- 设置合理的副本数量
- 配置健康检查

### 3. 缓存策略
- 利用 CDN 缓存静态资源
- 配置 Redis 缓存热点数据
- 使用数据库连接池

---

## 🎯 最佳实践

1. **代码管理**
   - 使用语义化版本号
   - 编写清晰的提交信息
   - 定期清理无用分支

2. **配置管理**
   - 敏感信息使用环境变量
   - 分环境管理配置
   - 定期备份配置

3. **监控告警**
   - 设置服务监控
   - 配置错误告警
   - 定期查看日志

4. **安全考虑**
   - 定期更新依赖
   - 使用 HTTPS
   - 配置访问控制

---

**🎉 现在你可以享受自动化的 Git 部署流程了！**

每次代码推送都会自动部署到生产环境，无需手动操作。
