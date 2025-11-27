#!/bin/bash

# CloudPointsMall 快速开发测试脚本

set -e

echo "⚡ 启动快速开发模式..."

# 检查是否已有数据库容器运行
if ! docker-compose ps | grep -q "postgres.*Up"; then
    echo "🗄️ 启动数据库服务..."
    docker-compose up -d postgres redis
    echo "⏳ 等待数据库启动..."
    sleep 10
else
    echo "✅ 数据库服务已运行"
fi

# 检查数据库连接
if docker-compose exec -T postgres pg_isready -U cloudpoints -d cloudpoints_mall; then
    echo "✅ 数据库连接正常"
else
    echo "❌ 数据库连接失败，重启数据库..."
    docker-compose restart postgres redis
    sleep 10
fi

# 检查并安装依赖
if [ ! -d "node_modules" ]; then
    echo "📦 安装项目依赖..."
    npm install
fi

# 启动后端开发服务 (热重载)
echo "🔧 启动后端开发服务 (热重载)..."
npm run dev:server &
BACKEND_PID=$!
echo "后端PID: $BACKEND_PID"

# 等待后端启动
echo "⏳ 等待后端服务启动..."
sleep 8

# 检查后端服务
for i in {1..5}; do
    if curl -f http://localhost:3001/api/health > /dev/null 2>&1; then
        echo "✅ 后端服务已启动"
        break
    else
        echo "⏳ 等待后端服务... ($i/5)"
        sleep 3
    fi
done

# 启动前端开发服务 (热重载)
echo "🌐 启动前端开发服务 (热重载)..."
npm run dev:client &
FRONTEND_PID=$!
echo "前端PID: $FRONTEND_PID"

# 保存PID到文件
echo $BACKEND_PID > .backend.pid
echo $FRONTEND_PID > .frontend.pid

echo ""
echo "🎉 快速开发环境启动完成！"
echo ""
echo "📱 访问地址："
echo "   前端应用: http://localhost:5000 (热重载)"
echo "   后端API: http://localhost:3001 (热重载)"
echo "   数据库管理: http://localhost:8080"
echo ""
echo "⚡ 开发特性："
echo "   ✅ 前端热重载 - 修改代码立即生效"
echo "   ✅ 后端热重载 - 修改代码自动重启"
echo "   ✅ 数据库持久化 - 数据不丢失"
echo "   ✅ 快速启动 - 只启动必要服务"
echo ""
echo "🔧 管理命令："
echo "   停止服务: ./scripts/stop-dev.sh"
echo "   重启后端: kill $(cat .backend.pid) && cd server && npm run dev &"
echo "   重启前端: kill $(cat .frontend.pid) && cd client && npm run dev &"
echo ""
echo "💡 优化建议："
echo "   - 修改前端代码会自动刷新浏览器"
echo "   - 修改后端代码会自动重启API服务"
echo "   - 数据库保持运行，重启速度更快"
echo ""

# 显示实时日志选项
read -p "是否在新终端查看实时日志？(y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "选择查看的日志："
    echo "1) 后端日志"
    echo "2) 前端日志" 
    echo "3) 数据库日志"
    read -p "请选择 (1-3): " -n 1 -r
    echo
    case $REPLY in
        1) 
            echo "在新终端运行: tail -f server/logs/combined.log"
            ;;
        2) 
            echo "前端日志在启动终端中显示"
            ;;
        3) 
            echo "在新终端运行: docker-compose logs -f postgres"
            ;;
        *) 
            echo "无效选择"
            ;;
    esac
fi
