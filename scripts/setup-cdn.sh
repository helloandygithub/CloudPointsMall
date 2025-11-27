#!/bin/bash

# CloudPointsMall CDN 配置脚本

set -e

echo "🌐 配置 CloudBase CDN 加速..."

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
export CDN_DOMAIN="cdn-yunshu-20251121-5gxvpzz4fc2a24d7.tcloudbaseapp.com"

echo "📋 CDN 配置信息："
echo "   环境 ID: $CLOUDBASE_ENV_ID"
echo "   CDN 域名: $CDN_DOMAIN"
echo "   配置时间: $(date)"

# 1. 构建前端应用
echo "🔨 构建前端应用..."
cd client
npm install
npm run build
cd ..

# 2. 部署静态资源到 CloudBase 托管
echo "📤 部署静态资源到 CloudBase 托管..."
tcb hosting deploy --src ./client/dist --envId $CLOUDBASE_ENV_ID

# 3. 启用 CDN 加速
echo "🚀 启用 CDN 加速..."
tcb hosting cdn enable --envId $CLOUDBASE_ENV_ID

# 4. 配置 CDN 缓存规则
echo "⚙️ 配置 CDN 缓存规则..."

# 静态资源缓存 30 天
tcb hosting cdn cache --pattern "*.js,*.css,*.png,*.jpg,*.jpeg,*.gif,*.ico,*.svg,*.woff,*.woff2,*.ttf,*.eot,*.webp,*.avif" --ttl 2592000 --envId $CLOUDBASE_ENV_ID

# HTML 文件缓存 2 小时
tcb hosting cdn cache --pattern "*.html" --ttl 7200 --envId $CLOUDBASE_ENV_ID

# API 接口不缓存
tcb hosting cdn cache --pattern "/api/*" --ttl 0 --envId $CLOUDBASE_ENV_ID

# 5. 配置 HTTPS
echo "🔒 配置 HTTPS 证书..."
tcb hosting ssl --auto --envId $CLOUDBASE_ENV_ID

# 6. 配置压缩
echo "📦 配置 Gzip/Brotli 压缩..."
tcb hosting cdn compression --enable --types "text/html,text/css,text/javascript,application/javascript,application/json" --envId $CLOUDBASE_ENV_ID

# 7. 配置安全头
echo "🛡️ 配置安全头..."
tcb hosting cdn headers --add "X-Frame-Options: SAMEORIGIN" --envId $CLOUDBASE_ENV_ID
tcb hosting cdn headers --add "X-Content-Type-Options: nosniff" --envId $CLOUDBASE_ENV_ID
tcb hosting cdn headers --add "X-XSS-Protection: 1; mode=block" --envId $CLOUDBASE_ENV_ID

# 8. 配置自定义域名（可选）
read -p "是否配置自定义域名？(y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    read -p "请输入自定义域名 (例如: cdn.cloudpoints.com): " CUSTOM_DOMAIN
    if [ ! -z "$CUSTOM_DOMAIN" ]; then
        echo "🌐 配置自定义域名: $CUSTOM_DOMAIN"
        tcb hosting domain add --domain $CUSTOM_DOMAIN --envId $CLOUDBASE_ENV_ID
        tcb hosting ssl --domain $CUSTOM_DOMAIN --auto --envId $CLOUDBASE_ENV_ID
    fi
fi

# 9. 预热 CDN 缓存
echo "🔥 预热 CDN 缓存..."
MAIN_URLS=(
    "/"
    "/login"
    "/register"
    "/points-mall"
    "/subsidy-zone"
    "/user-center"
)

for url in "${MAIN_URLS[@]}"; do
    echo "预热: https://$CDN_DOMAIN$url"
    tcb hosting cdn prefetch --url "https://$CDN_DOMAIN$url" --envId $CLOUDBASE_ENV_ID || true
done

# 10. 验证 CDN 配置
echo "🔍 验证 CDN 配置..."
sleep 10

# 检查 CDN 状态
if tcb hosting cdn status --envId $CLOUDBASE_ENV_ID | grep -q "enabled"; then
    echo "✅ CDN 已成功启用"
else
    echo "❌ CDN 启用失败，请检查配置"
fi

# 检查 HTTPS 证书
if curl -s -I "https://$CDN_DOMAIN" | grep -q "200 OK"; then
    echo "✅ HTTPS 证书配置成功"
else
    echo "❌ HTTPS 证书配置失败"
fi

# 检查压缩
if curl -s -H "Accept-Encoding: gzip" -I "https://$CDN_DOMAIN" | grep -q "gzip"; then
    echo "✅ Gzip 压缩已启用"
else
    echo "⚠️ Gzip 压缩可能未启用"
fi

echo ""
echo "🎉 CDN 配置完成！"
echo ""
echo "📱 访问地址："
echo "   CDN 加速域名: https://$CDN_DOMAIN"
echo "   原始域名: https://yunshu-20251121-5gxvpzz4fc2a24d7-1356235803.tcloudbaseapp.com"
echo ""
echo "📊 CDN 管理命令："
echo "   查看 CDN 状态: tcb hosting cdn status"
echo "   查看缓存统计: tcb hosting cdn stats"
echo "   刷新 CDN 缓存: tcb hosting cdn purge --url <url>"
echo "   预热 CDN 缓存: tcb hosting cdn prefetch --url <url>"
echo ""
echo "🔧 缓存配置："
echo "   静态资源 (js/css/图片): 30天"
echo "   HTML 文件: 2小时"
echo "   API 接口: 不缓存"
echo ""
echo "🛡️ 安全配置："
echo "   HTTPS: 强制启用"
echo "   压缩: Gzip + Brotli"
echo "   安全头: 已配置"
echo ""

# 显示性能测试结果
read -p "是否进行 CDN 性能测试？(y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🚀 进行 CDN 性能测试..."
    
    # 测试主页加载时间
    echo "测试主页加载时间..."
    time curl -s "https://$CDN_DOMAIN" > /dev/null
    
    # 测试静态资源加载
    echo "测试静态资源加载..."
    STATIC_FILES=$(curl -s "https://$CDN_DOMAIN" | grep -oP '(?<=src=")[^"]*\.(js|css)' | head -3)
    for file in $STATIC_FILES; do
        if [[ $file == /* ]]; then
            echo "测试: https://$CDN_DOMAIN$file"
            time curl -s "https://$CDN_DOMAIN$file" > /dev/null
        fi
    done
    
    echo "✅ 性能测试完成"
fi
