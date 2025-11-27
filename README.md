# CloudPointsMall - 云享积分平台

一个基于积分系统的电商平台，用户可以通过参与国补活动或上传购物小票来赚取积分，然后在积分商城中兑换商品。

## 🚀 技术栈

### 前端
- **React 19.2.0** - 最新版本的React框架
- **TypeScript 5.6.3** - 类型安全的JavaScript
- **Vite 7.1.9** - 现代化构建工具
- **TailwindCSS 4.1.14** - 原子化CSS框架
- **shadcn/ui** - 基于Radix UI的组件库
- **Wouter** - 轻量级路由库
- **React Query** - 数据获取和状态管理

### 后端
- **NestJS 10.3.0** - 企业级Node.js框架
- **TypeScript 5.6.3** - 全栈类型安全
- **PostgreSQL** - 关系型数据库
- **Drizzle ORM 0.39.1** - 类型安全的ORM
- **JWT + Passport** - 身份认证
- **Multer** - 文件上传处理
- **class-validator** - 数据验证

## 📁 项目结构

```
CloudPointsMall/
├── client/                 # 前端代码
│   ├── src/
│   │   ├── components/     # UI组件
│   │   ├── pages/         # 页面组件
│   │   ├── hooks/         # 自定义Hooks
│   │   └── lib/           # 工具库和Mock数据
├── server/                # 后端代码
│   ├── src/
│   │   ├── main.ts        # 应用入口
│   │   ├── app.module.ts  # 根模块
│   │   ├── database/      # 数据库模块
│   │   └── modules/       # 业务模块
│   │       ├── auth/      # 认证模块
│   │       ├── users/     # 用户模块
│   │       ├── points/    # 积分模块
│   │       ├── products/  # 商品模块
│   │       ├── orders/    # 订单模块
│   │       ├── upload/    # 上传模块
│   │       └── test/      # 测试模块
├── shared/                # 共享代码
│   └── schema.ts          # 数据库模式定义
├── migrations/            # 数据库迁移文件
└── uploads/               # 上传文件存储
```

## 🛠️ 安装和运行

### 1. 安装依赖

```bash
npm install
```

### 2. 环境配置

复制环境变量模板：
```bash
cp .env.example .env
```

配置 `.env` 文件：
```env
# 数据库配置
DATABASE_URL=postgresql://username:password@localhost:5432/cloudpointsmall

# JWT配置
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d

# 应用配置
NODE_ENV=development
PORT=3001
CORS_ORIGIN=http://localhost:5000

# 文件上传配置
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
```

### 3. 数据库设置

如果你有PostgreSQL数据库，可以运行迁移：
```bash
npm run db:push
```

### 4. 启动开发服务器

启动后端服务器：
```bash
npm run dev:server
```

启动前端开发服务器：
```bash
npm run dev:client
```

## 📚 API 文档

### 基础接口

- `GET /api/health` - 健康检查
- `GET /api/test/api-status` - API状态检查
- `GET /api/test/mock-data` - 模拟数据

### 认证相关

- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/sms/send` - 发送短信验证码
- `POST /api/auth/refresh` - 刷新Token

### 用户管理

- `GET /api/users/profile` - 获取用户信息
- `PUT /api/users/profile` - 更新用户资料
- `PUT /api/users/password` - 修改密码

### 积分系统

- `GET /api/points/balance` - 获取积分余额
- `GET /api/points/logs` - 获取积分流水
- `GET /api/points/statistics` - 获取积分统计

### 商品管理

- `GET /api/products` - 获取商品列表
- `GET /api/products/categories` - 获取商品分类
- `GET /api/products/:id` - 获取商品详情

### 订单管理

- `POST /api/orders/exchange` - 创建兑换订单
- `GET /api/orders/my` - 获取我的订单
- `GET /api/orders/my/:id` - 获取订单详情

### 文件上传

- `POST /api/upload/avatar` - 上传头像
- `POST /api/upload/product` - 上传商品图片
- `POST /api/upload/proof` - 上传晒单凭证

## 🔧 核心功能

### 1. 用户系统
- 手机号注册/登录
- JWT身份认证
- 用户资料管理
- 权限控制（普通用户/管理员）

### 2. 积分系统
- 积分获取（国补活动、晒单）
- 积分消费（商品兑换）
- 积分流水记录
- 积分统计分析

### 3. 商品管理
- 商品分类管理
- 商品CRUD操作
- 库存管理
- 商品上下架

### 4. 订单系统
- 兑换订单创建
- 订单状态管理
- 发货物流跟踪
- 订单审核流程

### 5. 文件上传
- 多类型文件支持
- 分类存储管理
- 文件大小限制
- 临时文件清理

## 🚀 部署

### 生产环境构建

```bash
# 构建前端和后端
npm run build

# 启动生产服务器
npm start
```

### Docker 部署

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3001
CMD ["npm", "start"]
```

### 环境变量配置

生产环境需要配置以下环境变量：
- `DATABASE_URL` - PostgreSQL数据库连接字符串
- `JWT_SECRET` - JWT密钥（强密码）
- `REDIS_HOST` - Redis主机地址（可选）
- `SMS_ACCESS_KEY_ID` - 短信服务密钥
- `OSS_BUCKET` - 对象存储桶名称

## 📊 数据库设计

### 核心表结构

- **users** - 用户信息表
- **point_logs** - 积分流水表
- **products** - 商品信息表
- **exchange_orders** - 兑换订单表
- **activities** - 积分活动表
- **subsidy_applications** - 国补申请表

### 关系设计

- 用户与积分流水：一对多
- 用户与订单：一对多
- 商品与订单：一对多
- 活动与申请：一对多

## 🔒 安全特性

- JWT身份认证
- 密码加密存储（bcrypt）
- 请求频率限制
- 文件类型验证
- SQL注入防护
- XSS防护

## 🧪 测试

```bash
# 运行测试
npm test

# 测试覆盖率
npm run test:coverage
```

## 📝 开发指南

### 添加新的API接口

1. 在对应模块创建DTO
2. 在Service中实现业务逻辑
3. 在Controller中添加路由
4. 添加权限验证（如需要）

### 数据库变更

1. 修改 `shared/schema.ts`
2. 生成迁移文件：`npm run db:generate`
3. 应用迁移：`npm run db:push`

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 📄 许可证

MIT License

## 📞 联系方式

如有问题，请联系开发团队。

---

**CloudPointsMall** - 让消费转化为收益的积分平台 🎯
