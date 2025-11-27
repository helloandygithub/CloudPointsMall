#!/bin/bash

# CloudPointsMall 腾讯云 CloudBase 云托管部署脚本

set -e

echo "🚀 开始部署 CloudPointsMall 到腾讯云 CloudBase 云托管..."

# 检查 CloudBase CLI 是否安装
if ! command -v tcb &> /dev/null; then
    echo "❌ CloudBase CLI 未安装，请先安装："
    echo "npm install -g @cloudbase/cli"
    exit 1
fi

# 检查是否已登录
if ! tcb auth list &> /dev/null; then
    echo "❌ 请先登录 CloudBase CLI："
    echo "tcb login"
    exit 1
fi

# 设置环境变量
export CLOUDBASE_ENV_ID="yunshu-20251121-5gxvpzz4fc2a24d7"

echo "📋 环境信息："
echo "   环境 ID: $CLOUDBASE_ENV_ID"
echo "   部署时间: $(date)"

# 构建前端应用
echo "🔨 构建前端应用..."
cd client
npm install
npm run build
cd ..

# 构建后端应用
echo "🔨 构建后端应用..."
cd server
npm install
npm run build
cd ..

# 部署服务
echo "🚀 部署云托管服务..."

# 部署数据库服务
echo "📊 部署 PostgreSQL 数据库服务..."
tcb run deploy --name postgres --src ./database

# 部署 Redis 缓存服务
echo "🔄 部署 Redis 缓存服务..."
tcb run deploy --name redis --src ./redis

# 等待数据库服务启动
echo "⏳ 等待数据库服务启动..."
sleep 30

# 部署后端服务
echo "⚙️ 部署后端 API 服务..."
tcb run deploy --name backend --src ./server

# 部署前端服务
echo "🌐 部署前端应用服务..."
tcb run deploy --name frontend --src ./client

# 部署 Nginx 负载均衡
echo "🔀 部署 Nginx 负载均衡服务..."
tcb run deploy --name nginx --src ./nginx

# 配置 CDN 加速
echo "🌐 配置 CDN 加速..."
./scripts/setup-cdn.sh

# 等待所有服务启动
echo "⏳ 等待所有服务启动..."
sleep 60

# 检查服务状态
echo "🔍 检查服务状态..."
tcb run list

# 检查服务健康状态
echo "💊 检查服务健康状态..."

# 检查后端服务
if tcb run logs --name backend --lines 10 | grep -q "Server is running"; then
    echo "✅ 后端服务运行正常"
else
    echo "❌ 后端服务可能存在问题，请检查日志"
    tcb run logs --name backend --lines 50
fi

# 检查前端服务
if tcb run logs --name frontend --lines 10 | grep -q "nginx"; then
    echo "✅ 前端服务运行正常"
else
    echo "❌ 前端服务可能存在问题，请检查日志"
    tcb run logs --name frontend --lines 50
fi

# 检查数据库服务
if tcb run logs --name postgres --lines 10 | grep -q "ready to accept connections"; then
    echo "✅ PostgreSQL 数据库运行正常"
else
    echo "❌ PostgreSQL 数据库可能存在问题，请检查日志"
    tcb run logs --name postgres --lines 50
fi

# 检查 Redis 服务
if tcb run logs --name redis --lines 10 | grep -q "Ready to accept connections"; then
    echo "✅ Redis 缓存服务运行正常"
else
    echo "❌ Redis 缓存服务可能存在问题，请检查日志"
    tcb run logs --name redis --lines 50
fi

echo ""
echo "🎉 CloudPointsMall 部署完成！"
echo ""
echo "📱 访问地址："
echo "   应用地址: https://yunshu-20251121-5gxvpzz4fc2a24d7-1356235803.tcloudbaseapp.com"
echo ""
echo "📊 管理命令："
echo "   查看服务: tcb run list"
echo "   查看日志: tcb run logs --name <service-name>"
echo "   服务详情: tcb run describe --name <service-name>"
echo "   服务指标: tcb run metrics --name <service-name>"
echo ""
echo "🔧 服务列表："
echo "   - frontend: 前端应用服务"
echo "   - backend: 后端 API 服务"
echo "   - nginx: 负载均衡服务"
echo "   - postgres: PostgreSQL 数据库"
echo "   - redis: Redis 缓存服务"
echo ""

# 显示实时日志（可选）
read -p "是否查看实时日志？(y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "选择要查看的服务日志："
    echo "1) backend - 后端服务"
    echo "2) frontend - 前端服务"
    echo "3) nginx - 负载均衡"
    echo "4) postgres - 数据库"
    echo "5) redis - 缓存"
    read -p "请选择 (1-5): " -n 1 -r
    echo
    case $REPLY in
        1) tcb run logs --name backend --follow ;;
        2) tcb run logs --name frontend --follow ;;
        3) tcb run logs --name nginx --follow ;;
        4) tcb run logs --name postgres --follow ;;
        5) tcb run logs --name redis --follow ;;
        *) echo "无效选择" ;;
    esac
fi
