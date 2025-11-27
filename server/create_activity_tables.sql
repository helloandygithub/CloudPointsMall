-- 创建国补上云活动表
CREATE TABLE IF NOT EXISTS cloud_subsidy_activities (
  id VARCHAR(255) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  cloud_provider VARCHAR(100) NOT NULL,
  service_type VARCHAR(100) NOT NULL,
  subsidy_rate DECIMAL(5,2) NOT NULL,
  max_subsidy_amount DECIMAL(10,2) NOT NULL,
  eligibility_rules TEXT,
  required_documents TEXT,
  application_deadline TIMESTAMP NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  participant_count INTEGER DEFAULT 0,
  total_subsidy_paid DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建晒单领积分活动表
CREATE TABLE IF NOT EXISTS bill_sharing_activities (
  id VARCHAR(255) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  bill_type VARCHAR(100) NOT NULL,
  subsidy_per_bill DECIMAL(10,2) NOT NULL,
  max_bills_per_user INTEGER NOT NULL,
  verification_rules TEXT,
  sharing_platforms TEXT,
  start_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  participant_count INTEGER DEFAULT 0,
  total_bills_shared INTEGER DEFAULT 0,
  total_subsidy_paid DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_cloud_subsidy_status ON cloud_subsidy_activities(status);
CREATE INDEX IF NOT EXISTS idx_cloud_subsidy_provider ON cloud_subsidy_activities(cloud_provider);
CREATE INDEX IF NOT EXISTS idx_cloud_subsidy_created_at ON cloud_subsidy_activities(created_at);

CREATE INDEX IF NOT EXISTS idx_bill_sharing_status ON bill_sharing_activities(status);
CREATE INDEX IF NOT EXISTS idx_bill_sharing_type ON bill_sharing_activities(bill_type);
CREATE INDEX IF NOT EXISTS idx_bill_sharing_created_at ON bill_sharing_activities(created_at);

-- 插入国补上云活动测试数据
INSERT INTO cloud_subsidy_activities (
  id, title, description, cloud_provider, service_type, subsidy_rate,
  max_subsidy_amount, eligibility_rules, required_documents, application_deadline,
  status, participant_count, total_subsidy_paid, created_at, updated_at
) VALUES 
(
  'cloud_subsidy_001',
  '阿里云ECS服务器国补上云',
  '支持中小企业使用阿里云ECS服务器，享受政府补贴',
  '阿里云',
  'ECS',
  50.00,
  5000.00,
  '["企业注册资本不超过1000万", "首次使用云服务", "承诺使用期限不少于1年"]',
  '["营业执照", "税务登记证", "法人身份证", "银行开户许可证"]',
  '2024-12-31 23:59:59',
  'active',
  156,
  78000.00,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
),
(
  'cloud_subsidy_002',
  '腾讯云数据库服务国补计划',
  '腾讯云数据库服务政府补贴，助力企业数字化转型',
  '腾讯云',
  'CDB',
  40.00,
  3000.00,
  '["中小微企业", "年营业额不超过5000万", "数字化转型需求"]',
  '["企业证明", "项目计划书", "技术方案"]',
  '2024-11-30 23:59:59',
  'active',
  89,
  45600.00,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
),
(
  'cloud_subsidy_003',
  '华为云CDN加速服务补贴',
  '华为云CDN内容分发网络服务政府补贴项目',
  '华为云',
  'CDN',
  60.00,
  2000.00,
  '["互联网企业", "有网站加速需求", "承诺使用期限6个月以上"]',
  '["网站备案证明", "企业资质", "使用计划"]',
  '2025-01-31 23:59:59',
  'active',
  67,
  28900.00,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- 插入晒单领积分活动测试数据
INSERT INTO bill_sharing_activities (
  id, title, description, bill_type, subsidy_per_bill, max_bills_per_user,
  verification_rules, sharing_platforms, start_date, end_date, status,
  participant_count, total_bills_shared, total_subsidy_paid, created_at, updated_at
) VALUES 
(
  'bill_sharing_001',
  '电费账单晒单领积分',
  '分享您的电费缴费账单，即可获得积分奖励',
  '电费',
  10.00,
  5,
  '["账单金额不少于100元", "账单时间为近3个月内", "必须为本人账单"]',
  '["微信朋友圈", "微博", "抖音"]',
  '2024-11-01 00:00:00',
  '2024-12-31 23:59:59',
  'active',
  1234,
  3456,
  34560.00,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
),
(
  'bill_sharing_002',
  '燃气费晒单赢现金',
  '晒燃气缴费账单，分享即可获得补贴奖励',
  '燃气费',
  8.00,
  3,
  '["账单金额不少于50元", "账单为近2个月内", "真实有效账单"]',
  '["微信朋友圈", "QQ空间", "小红书"]',
  '2024-11-15 00:00:00',
  '2025-01-15 23:59:59',
  'active',
  876,
  2134,
  17072.00,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
),
(
  'bill_sharing_003',
  '水费账单分享活动',
  '分享水费缴费记录，轻松获得现金补贴',
  '水费',
  6.00,
  4,
  '["账单金额不少于30元", "账单时间为近1个月内", "需要完整账单信息"]',
  '["微信朋友圈", "微博", "快手"]',
  '2024-12-01 00:00:00',
  '2025-02-28 23:59:59',
  'active',
  543,
  1678,
  10068.00,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);
