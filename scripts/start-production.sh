#!/bin/bash

# CloudPointsMall 生产环境启动脚本

set -e

echo "🚀 启动 CloudPointsMall 生产环境..."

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

# 设置环境变量
export NODE_ENV=production
export COMPOSE_PROJECT_NAME=cloudpoints

# 停止现有容器（如果存在）
echo "🛑 停止现有容器..."
docker-compose -f docker-compose.prod.yml down --remove-orphans

# 清理未使用的镜像和容器
echo "🧹 清理 Docker 资源..."
docker system prune -f

# 构建并启动服务
echo "🔨 构建并启动服务..."
docker-compose -f docker-compose.prod.yml up --build -d

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 30

# 检查服务状态
echo "🔍 检查服务状态..."
docker-compose -f docker-compose.prod.yml ps

# 检查健康状态
echo "💊 检查服务健康状态..."

# 检查数据库
if docker-compose -f docker-compose.prod.yml exec -T postgres pg_isready -U cloudpoints -d cloudpoints_mall; then
    echo "✅ PostgreSQL 数据库运行正常"
else
    echo "❌ PostgreSQL 数据库连接失败"
fi

# 检查 Redis
if docker-compose -f docker-compose.prod.yml exec -T redis redis-cli ping | grep -q PONG; then
    echo "✅ Redis 缓存运行正常"
else
    echo "❌ Redis 缓存连接失败"
fi

# 检查后端 API
if curl -f http://localhost:3001/health > /dev/null 2>&1; then
    echo "✅ 后端 API 运行正常"
else
    echo "❌ 后端 API 连接失败"
fi

# 检查前端应用
if curl -f http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ 前端应用运行正常"
else
    echo "❌ 前端应用连接失败"
fi

echo ""
echo "🎉 CloudPointsMall 生产环境启动完成！"
echo ""
echo "📱 访问地址："
echo "   前端应用: http://localhost:3000"
echo "   后端 API: http://localhost:3001"
echo "   数据库管理: http://localhost:8080"
echo ""
echo "📊 监控命令："
echo "   查看日志: docker-compose -f docker-compose.prod.yml logs -f"
echo "   查看状态: docker-compose -f docker-compose.prod.yml ps"
echo "   停止服务: docker-compose -f docker-compose.prod.yml down"
echo ""
echo "🔧 数据库连接信息："
echo "   主机: localhost:5432"
echo "   数据库: cloudpoints_mall"
echo "   用户名: cloudpoints"
echo "   密码: cloudpoints_password_2024"
echo ""

# 显示实时日志（可选）
read -p "是否查看实时日志？(y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    docker-compose -f docker-compose.prod.yml logs -f
fi
