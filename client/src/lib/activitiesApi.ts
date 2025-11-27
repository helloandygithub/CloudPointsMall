// 活动API客户端
import { API_ENDPOINTS, apiGet } from '@/lib/api';

// 后端活动数据接口
export interface BackendActivity {
  id: string;
  title: string;
  bannerImg: string;
  guideText: string;
  type: string;
  jumpUrl?: string;
  rewardPoints: string;
  status: string;
  sort: number;
  createdAt: string;
}

// 前端活动数据接口 (兼容现有代码)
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
  category?: 'points' | 'subsidy';
  displayOrder?: number;
  frontendVisible?: boolean;
  totalBudget?: number;
  usedBudget?: number;
  conditions?: string[];
  benefits?: string[];
}

// 转换后端数据到前端格式
function transformBackendActivity(backendActivity: BackendActivity): PointsActivity {
  return {
    id: backendActivity.id,
    name: backendActivity.title,
    type: backendActivity.type === 'link_order' ? 'cloud_subsidy' : 'share_order',
    description: backendActivity.guideText,
    pointsReward: parseInt(backendActivity.rewardPoints) || 0,
    currentParticipants: 0,
    status: backendActivity.status === 'ongoing' ? 'active' : 'ended',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '2024-12-31',
    rules: [backendActivity.guideText],
    createdAt: backendActivity.createdAt,
    category: backendActivity.type === 'link_order' ? 'subsidy' : 'points',
    displayOrder: backendActivity.sort,
    frontendVisible: true,
    conditions: [backendActivity.guideText],
    benefits: [`${backendActivity.rewardPoints}积分奖励`]
  };
}

// 获取活动列表
export async function fetchActivitiesFromAPI(): Promise<PointsActivity[]> {
  try {
    console.log('🔄 Fetching activities from API...');
    const response = await apiGet<{
      status: string;
      data: BackendActivity[];
      count: number;
    }>(API_ENDPOINTS.activities.list);
    
    console.log('✅ API Response:', response);
    
    if (response.status === 'success' && response.data) {
      const transformedActivities = response.data.map(transformBackendActivity);
      console.log('✅ Transformed activities:', transformedActivities);
      return transformedActivities;
    }
    
    console.warn('⚠️ API response not successful:', response);
    return [];
  } catch (error) {
    console.error('❌ Failed to fetch activities from API:', error);
    return [];
  }
}

// 获取活跃的活动
export async function getPointsActivitiesFromAPI(): Promise<PointsActivity[]> {
  const activities = await fetchActivitiesFromAPI();
  return activities.filter(activity => 
    activity.status === 'active' && 
    activity.frontendVisible !== false
  ).sort((a, b) => (a.displayOrder || 999) - (b.displayOrder || 999));
}

// 创建新活动
export async function createActivityAPI(activityData: {
  title: string;
  guideText: string;
  type: 'link_order' | 'screenshot' | 'daily_signin';
  rewardPoints: string;
  status: 'ongoing' | 'ended';
  sort?: number;
  bannerImg?: string;
  jumpUrl?: string;
}): Promise<BackendActivity> {
  try {
    console.log('🆕 Creating activity via API:', activityData);
    
    const response = await fetch(API_ENDPOINTS.activities.create, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(activityData),
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    console.log('✅ Activity created successfully:', result);
    
    if (result.status === 'success') {
      return result.data;
    }
    
    throw new Error(result.message || '创建活动失败');
  } catch (error) {
    console.error('❌ Failed to create activity:', error);
    throw error;
  }
}

// 获取单个活动详情
export async function getActivityAPI(id: string): Promise<BackendActivity> {
  try {
    console.log('🔍 Getting activity detail:', id);
    
    const response = await fetch(API_ENDPOINTS.activities.detail(id), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    console.log('✅ Activity detail fetched:', result);
    
    if (result.status === 'success') {
      return result.data;
    }
    
    throw new Error(result.message || '获取活动详情失败');
  } catch (error) {
    console.error('❌ Failed to get activity detail:', error);
    throw error;
  }
}

// 更新活动
export async function updateActivityAPI(id: string, updateData: {
  title?: string;
  guideText?: string;
  type?: 'link_order' | 'screenshot' | 'daily_signin';
  rewardPoints?: string;
  status?: 'ongoing' | 'paused' | 'ended';
  sort?: number;
  bannerImg?: string;
  jumpUrl?: string;
}): Promise<BackendActivity> {
  try {
    console.log('📝 Updating activity via API:', id, updateData);
    
    const response = await fetch(API_ENDPOINTS.activities.update(id), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    console.log('✅ Activity updated successfully:', result);
    
    if (result.status === 'success') {
      return result.data;
    }
    
    throw new Error(result.message || '更新活动失败');
  } catch (error) {
    console.error('❌ Failed to update activity:', error);
    throw error;
  }
}

// 删除活动
export async function deleteActivityAPI(id: string): Promise<void> {
  try {
    console.log('🗑️ Deleting activity via API:', id);
    
    const response = await fetch(API_ENDPOINTS.activities.delete(id), {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    console.log('✅ Activity deleted successfully:', result);
    
    if (result.status !== 'success') {
      throw new Error(result.message || '删除活动失败');
    }
  } catch (error) {
    console.error('❌ Failed to delete activity:', error);
    throw error;
  }
}
