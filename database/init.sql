-- CloudPointsMall 生产环境数据库初始化脚本

-- 创建扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- 用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mobile VARCHAR(20) UNIQUE NOT NULL,
    nickname VARCHAR(100),
    avatar_url TEXT,
    point_balance INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 活动表
CREATE TABLE activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    category VARCHAR(20) NOT NULL DEFAULT 'points',
    description TEXT,
    points_reward INTEGER NOT NULL,
    max_participants INTEGER,
    current_participants INTEGER DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'draft',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    rules JSONB DEFAULT '[]',
    conditions JSONB DEFAULT '[]',
    benefits JSONB DEFAULT '[]',
    total_budget BIGINT,
    used_budget BIGINT DEFAULT 0,
    frontend_visible BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 999,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 补贴活动表
CREATE TABLE subsidy_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    banner_img TEXT NOT NULL DEFAULT '/uploads/banners/subsidy-default.jpg',
    description TEXT NOT NULL,
    subsidy_amount DECIMAL(10,2) NOT NULL,
    original_price DECIMAL(10,2) NOT NULL,
    subsidy_price DECIMAL(10,2) NOT NULL,
    category VARCHAR(100) NOT NULL,
    eligibility_rules JSONB NOT NULL,
    required_documents JSONB NOT NULL,
    application_deadline TIMESTAMP,
    max_participants INTEGER,
    current_participants INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'ongoing',
    sort INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 商品表
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    points_price INTEGER NOT NULL,
    original_price DECIMAL(10,2),
    main_image TEXT,
    images JSONB DEFAULT '[]',
    stock INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active',
    type VARCHAR(20) DEFAULT 'physical',
    delivery_method VARCHAR(20) DEFAULT 'express',
    sales_count INTEGER DEFAULT 0,
    view_count INTEGER DEFAULT 0,
    tags JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 订单表
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_sn VARCHAR(50) UNIQUE NOT NULL,
    user_id UUID REFERENCES users(id),
    product_id UUID REFERENCES products(id),
    product_name VARCHAR(255) NOT NULL,
    product_type VARCHAR(20) NOT NULL,
    points_cost INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'pending_audit',
    delivery_info JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 积分记录表
CREATE TABLE point_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    activity_id UUID REFERENCES activities(id),
    points INTEGER NOT NULL,
    type VARCHAR(20) NOT NULL, -- 'earn' or 'spend'
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 活动参与记录表
CREATE TABLE activity_participations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    activity_id UUID REFERENCES activities(id),
    points_earned INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'pending',
    participated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, activity_id)
);

-- 创建索引
CREATE INDEX idx_activities_status ON activities(status);
CREATE INDEX idx_activities_category ON activities(category);
CREATE INDEX idx_activities_frontend_visible ON activities(frontend_visible);
CREATE INDEX idx_activities_display_order ON activities(display_order);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_point_logs_user_id ON point_logs(user_id);
CREATE INDEX idx_activity_participations_user_id ON activity_participations(user_id);

-- 创建更新时间触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为所有表添加更新时间触发器
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_activities_updated_at BEFORE UPDATE ON activities FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 插入初始数据
INSERT INTO activities (name, type, category, description, points_reward, max_participants, current_participants, status, start_date, end_date, rules, conditions, benefits, total_budget, used_budget, frontend_visible, display_order) VALUES
('国补上云专项活动', 'cloud_subsidy', 'points', '企业上云国家补贴申请，完成申请可获得积分奖励', 500, 1000, 234, 'active', '2024-01-01', '2024-12-31', 
 '["企业用户才能参与", "需要提供真实企业信息", "审核通过后发放积分"]',
 '["企业认证用户", "首次申请", "提供完整资料"]',
 '["500积分奖励", "专属客服支持", "优先审核"]',
 500000, 117000, true, 1),

('晒单领积分', 'share_order', 'points', '用户上传购买截图，审核通过后获得积分奖励', 50, NULL, 1567, 'active', '2024-01-01', '2024-12-31',
 '["上传真实购买截图", "每个订单只能晒单一次", "审核通过后24小时内到账"]',
 '["注册用户", "有效订单", "真实截图"]',
 '["50积分奖励", "参与抽奖", "积分加成"]',
 100000, 78350, true, 2),

('每日签到', 'daily_checkin', 'points', '每日签到获得积分，连续签到有额外奖励', 10, NULL, 3456, 'active', '2024-01-01', '2024-12-31',
 '["每日只能签到一次", "连续签到7天额外奖励50积分", "连续签到30天额外奖励200积分"]',
 '["注册用户", "每日限一次"]',
 '["每日10积分", "连续签到奖励", "月度大奖"]',
 200000, 34560, true, 3),

('新用户注册奖励', 'register_bonus', 'subsidy', '新用户完成注册即可获得丰厚积分奖励，开启积分之旅', 100, NULL, 2345, 'active', '2024-01-01', '2024-12-31',
 '["仅限新注册用户", "完成手机验证", "填写基本信息"]',
 '["新用户", "手机验证", "实名认证"]',
 '["100积分奖励", "新手礼包", "专属优惠券"]',
 1000000, 234500, true, 4),

('春节特别补贴', 'festival_bonus', 'subsidy', '春节期间特别推出的积分补贴活动，让您的节日更有意义', 200, 5000, 1234, 'active', '2024-02-01', '2024-02-29',
 '["活动期间每人限参与一次", "需要完成指定任务", "积分将在活动结束后统一发放"]',
 '["注册满30天", "完成实名认证", "参与节日任务"]',
 '["200积分奖励", "节日专属徽章", "抽奖机会"]',
 2000000, 246800, true, 5);

-- 插入商品数据
INSERT INTO products (name, description, category, points_price, original_price, main_image, images, stock, status, type, delivery_method, sales_count, view_count, tags) VALUES
('iPhone 15 Pro Max', '苹果最新旗舰手机，搭载A17 Pro芯片，钛金属机身，专业摄影系统', '数码电子', 12000, 9999.00, 
 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400',
 '["https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400", "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400"]',
 50, 'active', 'physical', 'express', 234, 1567, '["热门", "新品", "苹果"]'),

('MacBook Pro 14英寸', 'M3 Pro芯片，14英寸Liquid Retina XDR显示屏，专业级性能', '数码电子', 18000, 14999.00,
 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400',
 '["https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400", "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400"]',
 30, 'active', 'physical', 'express', 156, 2341, '["热门", "苹果", "笔记本"]'),

('京东购物卡 500元', '京东商城通用购物卡，可购买平台内所有商品', '虚拟卡券', 500, 500.00,
 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400',
 '["https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400"]',
 1000, 'active', 'virtual', 'email', 1234, 5678, '["热门", "购物卡", "虚拟"]');

-- 插入测试用户
INSERT INTO users (mobile, nickname, point_balance) VALUES
('13800138000', '测试用户1', 5000),
('13800138001', '测试用户2', 3000),
('13800138002', '测试用户3', 8000);

COMMIT;
