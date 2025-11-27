-- 创建补贴申请订单表
CREATE TABLE IF NOT EXISTS subsidy_application_orders (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  user_name VARCHAR(255) NOT NULL,
  subsidy_activity_id VARCHAR(255) NOT NULL,
  subsidy_activity_title VARCHAR(255) NOT NULL,
  requested_amount DECIMAL(10,2) NOT NULL,
  application_reason TEXT NOT NULL,
  supporting_documents TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  reviewer_comment TEXT,
  reviewed_at TIMESTAMP,
  reviewed_by VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_subsidy_orders_status ON subsidy_application_orders(status);
CREATE INDEX IF NOT EXISTS idx_subsidy_orders_user_id ON subsidy_application_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_subsidy_orders_created_at ON subsidy_application_orders(created_at);

-- 插入测试数据
INSERT INTO subsidy_application_orders (
  id, user_id, user_name, subsidy_activity_id, subsidy_activity_title,
  requested_amount, application_reason, supporting_documents, status,
  created_at, updated_at
) VALUES 
(
  'subsidy_order_test_001',
  'user_001',
  '张三',
  'subsidy_activity_001',
  '[补贴活动] 新能源汽车购车补贴',
  5000.00,
  '购买新能源汽车，符合政府补贴政策',
  '["购车发票.pdf", "身份证.jpg", "驾驶证.jpg"]',
  'pending',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
),
(
  'subsidy_order_test_002',
  'user_002',
  '李四',
  'subsidy_activity_002',
  '[补贴活动] 家电以旧换新补贴',
  1200.00,
  '家电以旧换新，申请政府补贴',
  '["旧家电回收证明.pdf", "新家电购买凭证.jpg"]',
  'approved',
  CURRENT_TIMESTAMP - INTERVAL '1 day',
  CURRENT_TIMESTAMP
),
(
  'subsidy_order_test_003',
  'user_003',
  '王五',
  'subsidy_activity_003',
  '[补贴活动] 节能家电补贴',
  800.00,
  '购买节能家电，申请节能补贴',
  '["购买发票.pdf", "节能认证.jpg"]',
  'paid',
  CURRENT_TIMESTAMP - INTERVAL '2 days',
  CURRENT_TIMESTAMP
);
