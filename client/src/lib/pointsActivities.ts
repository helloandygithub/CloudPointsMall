// 统一的活动数据管理（包含积分活动和补贴活动）
export interface PointsActivity {
  id: string;
  name: string;
  type: 'cloud_subsidy' | 'share_order' | 'daily_checkin' | 'referral' | 'custom' | 'register_bonus' | 'festival_bonus';
  description: string;
  pointsReward: number;
  maxParticipants?: number;
  currentParticipants: number;
  status: 'draft' | 'active' | 'ended';
  startDate: string;
  endDate: string;
  rules: string[];
  createdAt: string;
  updatedAt?: string;
  // 补贴活动特有字段
  category?: 'points' | 'subsidy'; // 区分积分活动和补贴活动
  displayOrder?: number;
  frontendVisible?: boolean;
  totalBudget?: number; // 总预算
  usedBudget?: number; // 已使用预算
  conditions?: string[]; // 参与条件
  benefits?: string[]; // 活动福利
}

// 模拟的活动数据 - 包含积分活动和补贴活动
let pointsActivities: PointsActivity[] = [
  // 积分活动
  {
    id: '1',
    name: '国补上云专项活动',
    type: 'cloud_subsidy',
    category: 'points',
    description: '企业上云国家补贴申请，完成申请可获得积分奖励',
    pointsReward: 500,
    maxParticipants: 1000,
    currentParticipants: 234,
    status: 'active',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    rules: ['企业用户才能参与', '需要提供真实企业信息', '审核通过后发放积分'],
    conditions: ['企业认证用户', '首次申请', '提供完整资料'],
    benefits: ['500积分奖励', '专属客服支持', '优先审核'],
    frontendVisible: true,
    displayOrder: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    name: '晒单领积分',
    type: 'share_order',
    category: 'points',
    description: '用户上传购买截图，审核通过后获得积分奖励',
    pointsReward: 50,
    currentParticipants: 1567,
    status: 'active',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    rules: ['上传真实购买截图', '每个订单只能晒单一次', '审核通过后24小时内到账'],
    conditions: ['注册用户', '有效订单', '真实截图'],
    benefits: ['50积分奖励', '参与抽奖', '积分加成'],
    frontendVisible: true,
    displayOrder: 2,
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: '3',
    name: '每日签到',
    type: 'daily_checkin',
    category: 'points',
    description: '每日签到获得积分，连续签到有额外奖励',
    pointsReward: 10,
    currentParticipants: 3456,
    status: 'active',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    rules: ['每日只能签到一次', '连续签到7天额外奖励50积分', '连续签到30天额外奖励200积分'],
    conditions: ['注册用户', '每日限一次'],
    benefits: ['每日10积分', '连续签到奖励', '月度大奖'],
    frontendVisible: true,
    displayOrder: 3,
    createdAt: new Date(Date.now() - 172800000).toISOString()
  },
  // 补贴活动
  {
    id: '4',
    name: '新用户注册奖励',
    type: 'register_bonus',
    category: 'subsidy',
    description: '新用户完成注册即可获得丰厚积分奖励，开启积分之旅',
    pointsReward: 100,
    currentParticipants: 2345,
    status: 'active',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    rules: ['仅限新注册用户', '完成手机验证', '填写基本信息'],
    conditions: ['新用户', '手机验证', '实名认证'],
    benefits: ['100积分奖励', '新手礼包', '专属优惠券'],
    totalBudget: 1000000,
    usedBudget: 234500,
    frontendVisible: true,
    displayOrder: 4,
    createdAt: new Date(Date.now() - 345600000).toISOString()
  },
  {
    id: '5',
    name: '春节特别补贴',
    type: 'festival_bonus',
    category: 'subsidy',
    description: '春节期间特别推出的积分补贴活动，让您的节日更有意义',
    pointsReward: 200,
    maxParticipants: 5000,
    currentParticipants: 1234,
    status: 'active',
    startDate: '2024-02-01',
    endDate: '2024-02-29',
    rules: ['活动期间每人限参与一次', '需要完成指定任务', '积分将在活动结束后统一发放'],
    conditions: ['注册满30天', '完成实名认证', '参与节日任务'],
    benefits: ['200积分奖励', '节日专属徽章', '抽奖机会'],
    totalBudget: 2000000,
    usedBudget: 246800,
    frontendVisible: true,
    displayOrder: 5,
    createdAt: new Date(Date.now() - 432000000).toISOString()
  }
];

// 应用localStorage中保存的状态变化
function applyStoredUpdates(activities: PointsActivity[]): PointsActivity[] {
  const statusUpdates = JSON.parse(localStorage.getItem('pointsActivityUpdates') || '{}');
  return activities.map(activity => {
    const updates = statusUpdates[activity.id];
    return updates ? { ...activity, ...updates } : activity;
  });
}

// 获取活跃的积分活动（用于前端展示）
export function getPointsActivities(): PointsActivity[] {
  const updatedActivities = applyStoredUpdates(pointsActivities);
  return updatedActivities.filter(activity => 
    activity.status === 'active' && 
    activity.frontendVisible !== false
  ).sort((a, b) => (a.displayOrder || 999) - (b.displayOrder || 999));
}

// 获取所有积分活动（用于管理后台）
export function getAllPointsActivities(): PointsActivity[] {
  return applyStoredUpdates(pointsActivities);
}

// 按分类获取活动
export function getActivitiesByCategory(category: 'points' | 'subsidy'): PointsActivity[] {
  const updatedActivities = applyStoredUpdates(pointsActivities);
  return updatedActivities.filter(activity => activity.category === category);
}

// 获取积分活动（积分活动管理用）
export function getPointsActivitiesForAdmin(): PointsActivity[] {
  const updatedActivities = applyStoredUpdates(pointsActivities);
  return updatedActivities.filter(activity => activity.category === 'points' || !activity.category);
}

// 获取补贴活动（补贴活动管理用）
export function getSubsidyActivitiesForAdmin(): PointsActivity[] {
  const updatedActivities = applyStoredUpdates(pointsActivities);
  return updatedActivities.filter(activity => activity.category === 'subsidy');
}

// 获取单个积分活动
export function getPointsActivity(id: string): PointsActivity | undefined {
  return pointsActivities.find(activity => activity.id === id);
}

// 添加新的积分活动
export function addPointsActivity(activity: PointsActivity): void {
  pointsActivities.push(activity);
}

// 更新积分活动
export function updatePointsActivity(id: string, updates: Partial<PointsActivity>): void {
  const index = pointsActivities.findIndex(activity => activity.id === id);
  if (index !== -1) {
    pointsActivities[index] = { ...pointsActivities[index], ...updates };
    
    // 保存状态变化到localStorage
    const statusUpdates = JSON.parse(localStorage.getItem('pointsActivityUpdates') || '{}');
    statusUpdates[id] = { ...statusUpdates[id], ...updates };
    localStorage.setItem('pointsActivityUpdates', JSON.stringify(statusUpdates));
  }
}

// 删除积分活动
export function deletePointsActivity(id: string): void {
  pointsActivities = pointsActivities.filter(activity => activity.id !== id);
}

// 获取活动类型标签
export function getActivityTypeLabel(type: string): string {
  const typeMap = {
    cloud_subsidy: '国补上云',
    share_order: '晒单领积分',
    daily_checkin: '每日签到',
    referral: '推荐奖励',
    custom: '自定义活动'
  };
  return typeMap[type as keyof typeof typeMap] || type;
}

// 获取活动类型图标
export function getActivityTypeIcon(type: string): string {
  const iconMap = {
    cloud_subsidy: '☁️',
    share_order: '📸',
    daily_checkin: '📅',
    referral: '👥',
    custom: '🎯'
  };
  return iconMap[type as keyof typeof iconMap] || '🎯';
}
