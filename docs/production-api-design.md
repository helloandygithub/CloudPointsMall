# 生产环境API设计

## 活动管理API

### 1. 获取活动列表
```
GET /api/activities
GET /api/activities?status=active&category=points
GET /api/activities?frontend_visible=true
```

### 2. 更新活动状态
```
PUT /api/activities/{id}/status
Body: { "status": "paused" | "active" | "ended" }
```

### 3. 创建活动
```
POST /api/activities
Body: {
  "name": "活动名称",
  "type": "cloud_subsidy",
  "category": "points",
  "description": "活动描述",
  "pointsReward": 500,
  "status": "draft",
  "startDate": "2024-01-01",
  "endDate": "2024-12-31",
  "conditions": ["条件1", "条件2"],
  "benefits": ["福利1", "福利2"],
  "frontendVisible": true,
  "displayOrder": 1
}
```

### 4. 更新活动
```
PUT /api/activities/{id}
Body: { 活动字段更新 }
```

### 5. 删除活动
```
DELETE /api/activities/{id}
```

## 数据库表结构

```sql
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
  rules JSONB,
  conditions JSONB,
  benefits JSONB,
  total_budget BIGINT,
  used_budget BIGINT DEFAULT 0,
  frontend_visible BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 999,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_activities_status ON activities(status);
CREATE INDEX idx_activities_category ON activities(category);
CREATE INDEX idx_activities_frontend_visible ON activities(frontend_visible);
```
