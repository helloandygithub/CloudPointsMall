#!/bin/bash

# CloudPointsMall 开发模式测试脚本

set -e

echo "🚀 启动 CloudPointsMall 开发测试环境..."

# 检查 Node.js 和 npm
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm 未安装，请先安装 npm"
    exit 1
fi

# 启动数据库服务 (Docker)
echo "🗄️ 启动数据库服务..."
docker-compose up -d postgres redis

# 等待数据库启动
echo "⏳ 等待数据库启动..."
sleep 15

# 检查数据库连接
if docker-compose exec -T postgres pg_isready -U cloudpoints -d cloudpoints_mall; then
    echo "✅ PostgreSQL 数据库已就绪"
else
    echo "❌ PostgreSQL 数据库连接失败"
    exit 1
fi

if docker-compose exec -T redis redis-cli ping | grep -q PONG; then
    echo "✅ Redis 缓存已就绪"
else
    echo "❌ Redis 缓存连接失败"
    exit 1
fi

# 安装依赖
echo "📦 安装项目依赖..."

# 后端依赖
echo "安装后端依赖..."
cd server
npm install
cd ..

# 前端依赖
echo "安装前端依赖..."
cd client
npm install
cd ..

# 启动后端服务 (开发模式)
echo "🔧 启动后端开发服务..."
cd server
npm run dev &
BACKEND_PID=$!
cd ..

# 等待后端启动
echo "⏳ 等待后端服务启动..."
sleep 10

# 检查后端服务
for i in {1..10}; do
    if curl -f http://localhost:3001/health > /dev/null 2>&1; then
        echo "✅ 后端服务已启动"
        break
    else
        echo "⏳ 等待后端服务... ($i/10)"
        sleep 3
    fi
done

# 启动前端服务 (开发模式)
echo "🌐 启动前端开发服务..."
cd client
npm run dev &
FRONTEND_PID=$!
cd ..

# 等待前端启动
echo "⏳ 等待前端服务启动..."
sleep 15

# 检查前端服务
for i in {1..10}; do
    if curl -f http://localhost:3000 > /dev/null 2>&1; then
        echo "✅ 前端服务已启动"
        break
    else
        echo "⏳ 等待前端服务... ($i/10)"
        sleep 3
    fi
done

echo ""
echo "🎉 开发测试环境启动完成！"
echo ""
echo "📱 测试地址："
echo "   前端应用: http://localhost:3000 (热重载)"
echo "   后端 API: http://localhost:3001 (热重载)"
echo "   数据库管理: http://localhost:8080"
echo ""
echo "🔧 开发特性："
echo "   ✅ 前端热重载 (修改代码自动刷新)"
echo "   ✅ 后端热重载 (修改代码自动重启)"
echo "   ✅ 数据库持久化"
echo "   ✅ 实时调试"
echo ""
echo "📊 管理命令："
echo "   查看后端日志: tail -f server/logs/combined.log"
echo "   重启后端: kill $BACKEND_PID && cd server && npm run dev &"
echo "   重启前端: kill $FRONTEND_PID && cd client && npm run dev &"
echo ""

# 保存进程 ID 到文件
echo $BACKEND_PID > .backend.pid
echo $FRONTEND_PID > .frontend.pid

echo "💡 提示："
echo "   - 修改前端代码会自动刷新浏览器"
echo "   - 修改后端代码会自动重启服务"
echo "   - 使用 Ctrl+C 停止服务"
echo ""

# 等待用户输入停止
echo "按 Enter 键停止所有服务..."
read

# 停止服务
echo "🛑 停止开发服务..."
kill $BACKEND_PID 2>/dev/null || true
kill $FRONTEND_PID 2>/dev/null || true
docker-compose down

# 清理 PID 文件
rm -f .backend.pid .frontend.pid

echo "✅ 开发环境已停止"
