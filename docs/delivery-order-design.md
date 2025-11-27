# 交付订单系统设计

## 1. 数据库表结构设计

### 交付订单表 (delivery_orders)

```sql
CREATE TABLE delivery_orders (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- 关联信息
  exchange_order_id VARCHAR NOT NULL REFERENCES exchange_orders(id) ON DELETE CASCADE,
  user_id VARCHAR NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id VARCHAR NOT NULL REFERENCES products(id),
  
  -- 订单快照信息
  order_sn VARCHAR(32) NOT NULL, -- 兑换订单号
  delivery_sn VARCHAR(32) NOT NULL UNIQUE, -- 交付单号 (DL + 时间戳)
  product_name TEXT NOT NULL,
  product_type product_type_enum NOT NULL, -- 'physical' | 'virtual'
  
  -- 交付方式和状态
  delivery_method delivery_method_enum NOT NULL, -- 'express' | 'email' | 'auto'
  status delivery_status_enum NOT NULL DEFAULT 'pending',
  -- pending: 待处理
  -- processing: 处理中  
  -- shipped: 已发货(实物)/已发送(虚拟)
  -- delivered: 已送达(实物)/已接收(虚拟)
  -- completed: 已完成
  -- failed: 交付失败
  -- cancelled: 已取消
  
  -- 收货信息 (JSON)
  delivery_info JSONB NOT NULL,
  -- 实物商品: { receiverName, receiverPhone, address, province, city, district, zipCode }
  -- 虚拟商品: { email, receiverName }
  
  -- 物流信息 (JSON) - 实物商品
  logistics_info JSONB,
  -- { company, trackingNumber, shippedAt, estimatedDelivery, actualDelivery, notes }
  
  -- 虚拟商品交付内容 (JSON)
  virtual_content JSONB,
  -- { activationCode, downloadUrl, instructions, validUntil }
  
  -- 交付凭证和备注
  delivery_proof TEXT, -- 发货凭证图片URL
  admin_remark TEXT, -- 管理员备注
  user_remark TEXT, -- 用户备注
  failure_reason TEXT, -- 失败原因
  
  -- 时间戳
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMP, -- 开始处理时间
  shipped_at TIMESTAMP, -- 发货/发送时间
  delivered_at TIMESTAMP, -- 送达/接收时间
  completed_at TIMESTAMP, -- 完成时间
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_delivery_orders_exchange_order_id ON delivery_orders(exchange_order_id);
CREATE INDEX idx_delivery_orders_user_id ON delivery_orders(user_id);
CREATE INDEX idx_delivery_orders_status ON delivery_orders(status);
CREATE INDEX idx_delivery_orders_delivery_method ON delivery_orders(delivery_method);
CREATE INDEX idx_delivery_orders_created_at ON delivery_orders(created_at);
```

### 枚举类型定义

```sql
-- 交付方式枚举
CREATE TYPE delivery_method_enum AS ENUM ('express', 'email', 'auto');

-- 交付状态枚举  
CREATE TYPE delivery_status_enum AS ENUM (
  'pending',     -- 待处理
  'processing',  -- 处理中
  'shipped',     -- 已发货/已发送
  'delivered',   -- 已送达/已接收
  'completed',   -- 已完成
  'failed',      -- 交付失败
  'cancelled'    -- 已取消
);
```

## 2. 交付流程设计

### 流程图
```
用户提交兑换订单 → 管理员审核通过 → 自动创建交付订单 → 管理员处理交付 → 用户确认收货 → 交付完成
     ↓                    ↓                    ↓                    ↓                ↓              ↓
pending_audit      pending_ship        pending(交付)      processing/shipped    delivered    completed
```

### 状态流转
1. **pending**: 兑换订单审核通过后自动创建，等待管理员处理
2. **processing**: 管理员开始处理交付
3. **shipped**: 
   - 实物商品：已发货，填写物流信息
   - 虚拟商品：已发送到邮箱，填写交付内容
4. **delivered**: 
   - 实物商品：物流显示已签收
   - 虚拟商品：用户确认已收到
5. **completed**: 交付流程完成
6. **failed**: 交付失败（地址错误、邮箱无效等）
7. **cancelled**: 交付取消（用户申请退款等）

## 3. API接口设计

### 管理后台接口
- `GET /api/admin/delivery-orders` - 获取交付订单列表
- `GET /api/admin/delivery-orders/:id` - 获取交付订单详情
- `PUT /api/admin/delivery-orders/:id/process` - 开始处理交付
- `PUT /api/admin/delivery-orders/:id/ship` - 标记已发货/发送
- `PUT /api/admin/delivery-orders/:id/complete` - 完成交付
- `PUT /api/admin/delivery-orders/:id/fail` - 标记失败
- `GET /api/admin/delivery-orders/stats` - 交付统计

### 用户端接口
- `GET /api/delivery-orders/my` - 获取我的交付订单
- `GET /api/delivery-orders/:id` - 获取交付订单详情
- `PUT /api/delivery-orders/:id/confirm` - 确认收货
- `PUT /api/delivery-orders/:id/feedback` - 提交反馈

## 4. 前端页面设计

### 管理后台交付管理
- 交付订单列表（支持筛选、搜索）
- 交付订单详情弹窗
- 批量操作功能
- 交付统计图表
- 物流信息录入表单
- 虚拟商品内容录入表单

### 用户中心交付管理
- 我的交付订单列表
- 交付进度跟踪
- 物流信息查询
- 确认收货功能
- 交付反馈功能

## 5. 特殊功能

### 虚拟商品自动交付
- 预设激活码池
- 自动分配激活码
- 邮件模板配置
- 自动发送邮件

### 实物商品物流跟踪
- 第三方物流API集成
- 自动更新物流状态
- 异常物流提醒
- 签收自动确认

### 交付异常处理
- 地址错误重新发货
- 邮箱无效重新发送
- 物流异常处理
- 用户投诉处理
