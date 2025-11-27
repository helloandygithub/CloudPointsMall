#!/bin/bash

# CloudPointsMall Git 仓库部署准备脚本

set -e

echo "📦 准备 Git 仓库部署..."

# 检查是否在 Git 仓库中
if [ ! -d ".git" ]; then
    echo "🔧 初始化 Git 仓库..."
    git init
    
    # 添加 .gitignore
    cat > .gitignore << EOF
# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Production builds
/client/dist/
/server/dist/
/client/build/

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Logs
logs/
*.log
/server/logs/

# Runtime data
pids/
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/

# nyc test coverage
.nyc_output/

# Dependency directories
jspm_packages/

# Optional npm cache directory
.npm

# Optional REPL history
.node_repl_history

# Output of 'npm pack'
*.tgz

# Yarn Integrity file
.yarn-integrity

# dotenv environment variables file
.env

# IDE files
.vscode/
.idea/
*.swp
*.swo
*~

# OS generated files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# Docker
.dockerignore

# Temporary files
tmp/
temp/

# Database data (for local development)
/database/data/
/redis/data/

# Uploads
/server/uploads/

# Build artifacts
*.tgz
*.tar.gz

# CloudBase
.tcb_tmp/
EOF

    echo "✅ .gitignore 文件已创建"
fi

# 检查 cloudbaserc.json 是否存在
if [ ! -f "cloudbaserc.json" ]; then
    echo "❌ cloudbaserc.json 文件不存在，请先运行项目初始化"
    exit 1
fi

echo "✅ cloudbaserc.json 配置文件已存在"

# 添加部署相关文件
echo "📝 添加部署相关文件..."

# 创建 CloudBase 部署配置
cat > .cloudbase/deploy.yml << 'EOF'
# CloudBase 自动部署配置
name: cloudpoints-mall-deploy

on:
  push:
    branches: [ main, master ]
  pull_request:
    branches: [ main, master ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v3
      
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
        
    - name: Install CloudBase CLI
      run: npm install -g @cloudbase/cli
      
    - name: Deploy to CloudBase
      env:
        CLOUDBASE_SECRET_ID: ${{ secrets.CLOUDBASE_SECRET_ID }}
        CLOUDBASE_SECRET_KEY: ${{ secrets.CLOUDBASE_SECRET_KEY }}
      run: |
        tcb login --key
        tcb framework deploy --verbose
EOF

mkdir -p .cloudbase
echo "✅ CloudBase 部署配置已创建"

# 创建 README 部署说明
cat > DEPLOY.md << 'EOF'
# CloudPointsMall 部署说明

## Git 仓库部署步骤

### 1. 推送代码到 Git 仓库
```bash
git add .
git commit -m "Initial commit for CloudBase deployment"
git remote add origin <your-git-repo-url>
git push -u origin main
```

### 2. 在 CloudBase 控制台配置
1. 选择"通过 Git 仓库部署"
2. 输入 Git 仓库地址
3. 选择分支: main
4. 构建配置: 自动检测 (cloudbaserc.json)
5. 确认部署

### 3. 环境变量配置
在 CloudBase 控制台设置以下环境变量:
- NODE_ENV=production
- DATABASE_URL=postgresql://cloudpoints:cloudpoints_password_2024@postgres:5432/cloudpoints_mall
- REDIS_URL=redis://:redis_password_2024@redis:6379
- JWT_SECRET=cloudbase_jwt_secret_2024

### 4. 自动部署
代码推送后会自动触发部署流程
EOF

echo "✅ 部署说明文档已创建"

# 检查并添加所有文件
echo "📋 检查项目文件..."

# 必要文件检查
REQUIRED_FILES=(
    "cloudbaserc.json"
    "client/package.json"
    "server/package.json"
    "client/Dockerfile.cloudbase"
    "server/Dockerfile.cloudbase"
    "nginx/Dockerfile.cloudbase"
    "database/Dockerfile.cloudbase"
    "redis/Dockerfile.cloudbase"
)

for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file"
    else
        echo "❌ $file (缺失)"
    fi
done

# 添加所有文件到 Git
echo "📦 添加文件到 Git..."
git add .

# 检查 Git 状态
echo "📊 Git 状态:"
git status --short

echo ""
echo "🎉 Git 仓库部署准备完成！"
echo ""
echo "📋 下一步操作:"
echo "1. 提交代码: git commit -m 'Prepare for CloudBase deployment'"
echo "2. 添加远程仓库: git remote add origin <your-repo-url>"
echo "3. 推送代码: git push -u origin main"
echo "4. 在 CloudBase 控制台选择 'Git 仓库部署'"
echo ""
echo "📄 部署文档: 查看 DEPLOY.md 文件"
EOF
