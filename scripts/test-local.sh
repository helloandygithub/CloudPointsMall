#!/bin/bash

# CloudPointsMall 本地测试脚本

set -e

echo "🧪 启动 CloudPointsMall 本地测试环境..."

# 检查 Docker 是否安装
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装，请先安装 Docker"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose 未安装，请先安装 Docker Compose"
    exit 1
fi

# 创建必要的目录
echo "📁 创建必要的目录..."
mkdir -p logs
mkdir -p server/logs
mkdir -p server/uploads
mkdir -p database/data
mkdir -p redis/data

# 停止现有容器
echo "🛑 停止现有容器..."
docker-compose -f docker-compose.yml down --remove-orphans || true

# 清理旧的镜像和容器
echo "🧹 清理 Docker 资源..."
docker system prune -f

# 构建并启动服务
echo "🔨 构建并启动所有服务..."
docker-compose -f docker-compose.yml up --build -d

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 30

# 检查服务状态
echo "🔍 检查服务状态..."
docker-compose ps

# 健康检查
echo "💊 进行健康检查..."

# 检查 PostgreSQL
echo "检查 PostgreSQL 数据库..."
if docker-compose exec -T postgres pg_isready -U cloudpoints -d cloudpoints_mall; then
    echo "✅ PostgreSQL 数据库运行正常"
else
    echo "❌ PostgreSQL 数据库连接失败"
    docker-compose logs postgres
fi

# 检查 Redis
echo "检查 Redis 缓存..."
if docker-compose exec -T redis redis-cli ping | grep -q PONG; then
    echo "✅ Redis 缓存运行正常"
else
    echo "❌ Redis 缓存连接失败"
    docker-compose logs redis
fi

# 等待后端启动
echo "等待后端服务启动..."
sleep 20

# 检查后端 API
echo "检查后端 API..."
for i in {1..10}; do
    if curl -f http://localhost:3001/health > /dev/null 2>&1; then
        echo "✅ 后端 API 运行正常"
        break
    else
        echo "⏳ 等待后端 API 启动... ($i/10)"
        sleep 5
    fi
done

# 检查前端应用
echo "检查前端应用..."
for i in {1..10}; do
    if curl -f http://localhost:3000 > /dev/null 2>&1; then
        echo "✅ 前端应用运行正常"
        break
    else
        echo "⏳ 等待前端应用启动... ($i/10)"
        sleep 5
    fi
done

# 检查 Nginx
echo "检查 Nginx 负载均衡..."
if curl -f http://localhost:80 > /dev/null 2>&1; then
    echo "✅ Nginx 负载均衡运行正常"
else
    echo "❌ Nginx 负载均衡连接失败"
    docker-compose logs nginx
fi

echo ""
echo "🎉 本地测试环境启动完成！"
echo ""
echo "📱 测试地址："
echo "   前端应用: http://localhost:3000"
echo "   后端 API: http://localhost:3001"
echo "   Nginx 入口: http://localhost:80"
echo "   数据库管理: http://localhost:8080"
echo "   Redis 管理: http://localhost:8081"
echo ""
echo "🧪 功能测试建议："
echo "1. 访问前端应用，测试页面加载"
echo "2. 测试用户注册和登录功能"
echo "3. 测试积分商城和活动专区"
echo "4. 在管理后台创建/暂停活动，观察前端实时更新"
echo "5. 测试 WebSocket 实时通信"
echo ""
echo "📊 监控命令："
echo "   查看所有容器: docker-compose ps"
echo "   查看实时日志: docker-compose logs -f"
echo "   查看特定服务日志: docker-compose logs -f backend"
echo "   重启服务: docker-compose restart backend"
echo "   停止环境: docker-compose down"
echo ""

# 显示实时日志选项
read -p "是否查看实时日志？(y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "选择要查看的服务："
    echo "1) 所有服务"
    echo "2) 后端服务"
    echo "3) 前端服务"
    echo "4) 数据库服务"
    echo "5) Redis 服务"
    echo "6) Nginx 服务"
    read -p "请选择 (1-6): " -n 1 -r
    echo
    case $REPLY in
        1) docker-compose logs -f ;;
        2) docker-compose logs -f backend ;;
        3) docker-compose logs -f frontend ;;
        4) docker-compose logs -f postgres ;;
        5) docker-compose logs -f redis ;;
        6) docker-compose logs -f nginx ;;
        *) echo "无效选择" ;;
    esac
fi
