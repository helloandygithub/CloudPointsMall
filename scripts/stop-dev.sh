#!/bin/bash

# CloudPointsMall 停止开发服务脚本

echo "🛑 停止开发服务..."

# 停止前后端服务
if [ -f ".backend.pid" ]; then
    BACKEND_PID=$(cat .backend.pid)
    if kill -0 $BACKEND_PID 2>/dev/null; then
        echo "停止后端服务 (PID: $BACKEND_PID)"
        kill $BACKEND_PID
    fi
    rm -f .backend.pid
fi

if [ -f ".frontend.pid" ]; then
    FRONTEND_PID=$(cat .frontend.pid)
    if kill -0 $FRONTEND_PID 2>/dev/null; then
        echo "停止前端服务 (PID: $FRONTEND_PID)"
        kill $FRONTEND_PID
    fi
    rm -f .frontend.pid
fi

# 可选：停止数据库 (通常保持运行以加快下次启动)
read -p "是否同时停止数据库服务？(y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🗄️ 停止数据库服务..."
    docker-compose down
else
    echo "💡 数据库服务保持运行，下次启动更快"
fi

echo "✅ 开发服务已停止"
