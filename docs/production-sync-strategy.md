# 生产环境实时同步策略

## 1. WebSocket实时推送

### 后端实现
```javascript
// WebSocket服务器
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 3001 });

// 当活动状态更新时
async function updateActivityStatus(activityId, status) {
  // 更新数据库
  await db.activities.update(
    { status, updated_at: new Date() },
    { where: { id: activityId } }
  );
  
  // 广播给所有连接的客户端
  const message = JSON.stringify({
    type: 'ACTIVITY_UPDATED',
    activity: { id: activityId, status },
    timestamp: new Date().toISOString()
  });
  
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}
```

### 前端实现
```typescript
// 在组件中监听实时更新
useEffect(() => {
  const handleActivityUpdate = (event: CustomEvent) => {
    const updatedActivity = event.detail;
    setActivities(prev => 
      prev.map(activity => 
        activity.id === updatedActivity.id 
          ? { ...activity, ...updatedActivity }
          : activity
      )
    );
  };

  window.addEventListener('activityUpdated', handleActivityUpdate);
  return () => window.removeEventListener('activityUpdated', handleActivityUpdate);
}, []);
```

## 2. Server-Sent Events (SSE)

```typescript
// 后端SSE端点
app.get('/api/activities/stream', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive'
  });

  const clientId = Date.now();
  clients.set(clientId, res);

  req.on('close', () => {
    clients.delete(clientId);
  });
});

// 前端SSE监听
const eventSource = new EventSource('/api/activities/stream');
eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.type === 'ACTIVITY_UPDATED') {
    // 更新本地状态
    updateLocalActivity(data.activity);
  }
};
```

## 3. 缓存策略

### Redis缓存
```javascript
// 缓存活动数据
const redis = require('redis');
const client = redis.createClient();

// 获取活动时先查缓存
async function getActiveActivities() {
  const cached = await client.get('activities:active');
  if (cached) {
    return JSON.parse(cached);
  }
  
  const activities = await db.activities.findAll({
    where: { status: 'active', frontend_visible: true }
  });
  
  // 缓存5分钟
  await client.setex('activities:active', 300, JSON.stringify(activities));
  return activities;
}

// 更新活动时清除缓存
async function updateActivity(id, updates) {
  await db.activities.update(updates, { where: { id } });
  
  // 清除相关缓存
  await client.del('activities:active');
  await client.del(`activity:${id}`);
  
  // 通知前端更新
  broadcastActivityUpdate(id, updates);
}
```

## 4. 乐观更新

```typescript
// 前端乐观更新
const updateActivityStatus = async (id: string, status: string) => {
  // 1. 立即更新UI（乐观更新）
  setActivities(prev => 
    prev.map(activity => 
      activity.id === id ? { ...activity, status } : activity
    )
  );

  try {
    // 2. 发送API请求
    await updateActivityStatusAPI(id, status);
  } catch (error) {
    // 3. 如果失败，回滚UI状态
    setActivities(prev => 
      prev.map(activity => 
        activity.id === id ? { ...activity, status: originalStatus } : activity
      )
    );
    
    toast.error('更新失败，请重试');
  }
};
```

## 5. 数据一致性保证

### 数据库事务
```sql
BEGIN;
  UPDATE activities SET status = 'paused' WHERE id = $1;
  INSERT INTO activity_logs (activity_id, action, user_id, timestamp) 
  VALUES ($1, 'paused', $2, NOW());
COMMIT;
```

### 分布式锁
```javascript
const redlock = new Redlock([redis]);

async function updateActivityWithLock(activityId, updates) {
  const lock = await redlock.lock(`activity:${activityId}`, 1000);
  
  try {
    // 执行更新操作
    await updateActivity(activityId, updates);
  } finally {
    await lock.unlock();
  }
}
```
