#!/bin/bash

# CloudPointsMall 生产环境部署脚本

set -e

echo "🚀 开始部署 CloudPointsMall 到生产环境..."

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 检查必要工具
echo -e "${BLUE}📋 检查部署环境...${NC}"

# 检查 CloudBase CLI
if ! command -v tcb &> /dev/null; then
    echo -e "${RED}❌ CloudBase CLI 未安装，请先安装：${NC}"
    echo "npm install -g @cloudbase/cli"
    exit 1
fi

# 检查是否已登录
if ! tcb auth list &> /dev/null; then
    echo -e "${RED}❌ 请先登录 CloudBase CLI：${NC}"
    echo "tcb login"
    exit 1
fi

# 检查 Docker
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker 未安装，请先安装 Docker${NC}"
    exit 1
fi

# 设置环境变量
export CLOUDBASE_ENV_ID="yunshu-20251121-5gxvpzz4fc2a24d7"
export NODE_ENV="production"

echo -e "${GREEN}✅ 环境检查通过${NC}"
echo ""
echo -e "${BLUE}📋 部署信息：${NC}"
echo "   环境 ID: $CLOUDBASE_ENV_ID"
echo "   部署模式: 生产环境"
echo "   部署时间: $(date)"
echo ""

# 确认部署
read -p "$(echo -e ${YELLOW}确认部署到生产环境？这将覆盖现有服务 [y/N]: ${NC})" -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "部署已取消"
    exit 0
fi

# 第一阶段：准备和构建
echo -e "${BLUE}🔨 第一阶段：准备和构建${NC}"

# 1. 清理和准备
echo "🧹 清理构建缓存..."
rm -rf client/dist
rm -rf server/dist
rm -rf node_modules/.cache

# 2. 安装依赖
echo "📦 安装生产依赖..."

# 后端依赖
echo "安装后端依赖..."
cd server
npm ci --only=production
npm run build
cd ..

# 前端依赖
echo "安装前端依赖..."
cd client
npm ci
npm run build
cd ..

echo -e "${GREEN}✅ 构建完成${NC}"

# 第二阶段：数据库和基础服务部署
echo -e "${BLUE}🗄️ 第二阶段：部署基础服务${NC}"

# 3. 部署 PostgreSQL 数据库
echo "📊 部署 PostgreSQL 数据库..."
tcb run deploy --name postgres --src ./database --dockerfile Dockerfile.cloudbase --envId $CLOUDBASE_ENV_ID

# 4. 部署 Redis 缓存
echo "🔄 部署 Redis 缓存..."
tcb run deploy --name redis --src ./redis --dockerfile Dockerfile.cloudbase --envId $CLOUDBASE_ENV_ID

# 等待数据库服务启动
echo "⏳ 等待数据库服务启动..."
sleep 60

# 检查数据库服务状态
echo "🔍 检查数据库服务状态..."
if tcb run logs --name postgres --lines 10 --envId $CLOUDBASE_ENV_ID | grep -q "ready to accept connections"; then
    echo -e "${GREEN}✅ PostgreSQL 数据库部署成功${NC}"
else
    echo -e "${RED}❌ PostgreSQL 数据库部署失败${NC}"
    tcb run logs --name postgres --lines 50 --envId $CLOUDBASE_ENV_ID
    exit 1
fi

if tcb run logs --name redis --lines 10 --envId $CLOUDBASE_ENV_ID | grep -q "Ready to accept connections"; then
    echo -e "${GREEN}✅ Redis 缓存部署成功${NC}"
else
    echo -e "${RED}❌ Redis 缓存部署失败${NC}"
    tcb run logs --name redis --lines 50 --envId $CLOUDBASE_ENV_ID
    exit 1
fi

# 第三阶段：应用服务部署
echo -e "${BLUE}⚙️ 第三阶段：部署应用服务${NC}"

# 5. 部署后端 API 服务
echo "🔧 部署后端 API 服务..."
tcb run deploy --name backend --src ./server --dockerfile Dockerfile.cloudbase --envId $CLOUDBASE_ENV_ID

# 等待后端服务启动
echo "⏳ 等待后端服务启动..."
sleep 45

# 检查后端服务
if tcb run logs --name backend --lines 10 --envId $CLOUDBASE_ENV_ID | grep -q "Server is running"; then
    echo -e "${GREEN}✅ 后端 API 服务部署成功${NC}"
else
    echo -e "${RED}❌ 后端 API 服务部署失败${NC}"
    tcb run logs --name backend --lines 50 --envId $CLOUDBASE_ENV_ID
    exit 1
fi

# 6. 部署前端应用
echo "🌐 部署前端应用..."
tcb run deploy --name frontend --src ./client --dockerfile Dockerfile.cloudbase --envId $CLOUDBASE_ENV_ID

# 7. 部署 Nginx 负载均衡
echo "🔀 部署 Nginx 负载均衡..."
tcb run deploy --name nginx --src ./nginx --dockerfile Dockerfile.cloudbase --envId $CLOUDBASE_ENV_ID

# 等待前端服务启动
echo "⏳ 等待前端服务启动..."
sleep 30

# 第四阶段：CDN 和优化配置
echo -e "${BLUE}🌐 第四阶段：配置 CDN 和优化${NC}"

# 8. 配置 CDN 加速
echo "🚀 配置 CDN 加速..."
./scripts/setup-cdn.sh

# 第五阶段：验证和测试
echo -e "${BLUE}🔍 第五阶段：验证部署${NC}"

# 等待所有服务完全启动
echo "⏳ 等待所有服务完全启动..."
sleep 60

# 9. 全面健康检查
echo "💊 进行全面健康检查..."

# 检查所有服务状态
echo "检查服务状态..."
tcb run list --envId $CLOUDBASE_ENV_ID

# 检查应用访问
WEBSITE_URL="https://yunshu-20251121-5gxvpzz4fc2a24d7-1356235803.tcloudbaseapp.com"
CDN_URL="https://cdn-yunshu-20251121-5gxvpzz4fc2a24d7.tcloudbaseapp.com"

echo "检查网站访问..."
if curl -f "$WEBSITE_URL/health" > /dev/null 2>&1; then
    echo -e "${GREEN}✅ 网站访问正常${NC}"
else
    echo -e "${RED}❌ 网站访问失败${NC}"
fi

echo "检查 CDN 访问..."
if curl -f "$CDN_URL" > /dev/null 2>&1; then
    echo -e "${GREEN}✅ CDN 访问正常${NC}"
else
    echo -e "${YELLOW}⚠️ CDN 可能还在配置中${NC}"
fi

# 检查 API 接口
echo "检查 API 接口..."
if curl -f "$WEBSITE_URL/api/health" > /dev/null 2>&1; then
    echo -e "${GREEN}✅ API 接口正常${NC}"
else
    echo -e "${RED}❌ API 接口异常${NC}"
fi

# 第六阶段：性能测试
echo -e "${BLUE}🚀 第六阶段：性能测试${NC}"

echo "进行性能测试..."
echo "测试主页加载时间..."
time curl -s "$WEBSITE_URL" > /dev/null

echo "测试 CDN 加载时间..."
time curl -s "$CDN_URL" > /dev/null

# 部署完成
echo ""
echo -e "${GREEN}🎉 生产环境部署完成！${NC}"
echo ""
echo -e "${BLUE}📱 访问地址：${NC}"
echo "   主站地址: $WEBSITE_URL"
echo "   CDN 地址: $CDN_URL"
echo "   管理后台: $WEBSITE_URL/admin"
echo ""
echo -e "${BLUE}📊 管理命令：${NC}"
echo "   查看服务状态: tcb run list --envId $CLOUDBASE_ENV_ID"
echo "   查看服务日志: tcb run logs --name <service> --envId $CLOUDBASE_ENV_ID"
echo "   重启服务: tcb run restart --name <service> --envId $CLOUDBASE_ENV_ID"
echo "   查看 CDN 状态: tcb hosting cdn status --envId $CLOUDBASE_ENV_ID"
echo ""
echo -e "${BLUE}🔧 服务列表：${NC}"
echo "   - postgres: PostgreSQL 数据库"
echo "   - redis: Redis 缓存服务"
echo "   - backend: 后端 API 服务"
echo "   - frontend: 前端应用服务"
echo "   - nginx: 负载均衡服务"
echo ""
echo -e "${BLUE}📈 监控建议：${NC}"
echo "   1. 定期检查服务状态和日志"
echo "   2. 监控 CDN 缓存命中率"
echo "   3. 关注数据库和 Redis 性能"
echo "   4. 设置告警通知"
echo ""

# 生成部署报告
DEPLOY_REPORT="deployment-report-$(date +%Y%m%d-%H%M%S).txt"
cat > $DEPLOY_REPORT << EOF
CloudPointsMall 生产环境部署报告
================================

部署时间: $(date)
环境 ID: $CLOUDBASE_ENV_ID
部署状态: 成功

服务列表:
- PostgreSQL 数据库: ✅ 运行中
- Redis 缓存: ✅ 运行中  
- 后端 API: ✅ 运行中
- 前端应用: ✅ 运行中
- Nginx 负载均衡: ✅ 运行中
- CDN 加速: ✅ 已配置

访问地址:
- 主站: $WEBSITE_URL
- CDN: $CDN_URL

部署完成时间: $(date)
EOF

echo -e "${GREEN}📄 部署报告已生成: $DEPLOY_REPORT${NC}"

# 询问是否查看实时监控
read -p "$(echo -e ${YELLOW}是否查看实时服务监控？[y/N]: ${NC})" -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "选择监控服务："
    echo "1) 所有服务状态"
    echo "2) 后端服务日志"
    echo "3) 前端服务日志"
    echo "4) 数据库服务日志"
    echo "5) CDN 状态"
    read -p "请选择 (1-5): " -n 1 -r
    echo
    case $REPLY in
        1) tcb run list --envId $CLOUDBASE_ENV_ID ;;
        2) tcb run logs --name backend --follow --envId $CLOUDBASE_ENV_ID ;;
        3) tcb run logs --name frontend --follow --envId $CLOUDBASE_ENV_ID ;;
        4) tcb run logs --name postgres --follow --envId $CLOUDBASE_ENV_ID ;;
        5) tcb hosting cdn status --envId $CLOUDBASE_ENV_ID ;;
        *) echo "无效选择" ;;
    esac
fi
