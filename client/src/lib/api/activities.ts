// 生产环境活动API管理
import { API_ENDPOINTS, apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';

export interface PointsActivity {
  id: string;
  name: string;
  type: 'cloud_subsidy' | 'share_order' | 'daily_checkin' | 'referral' | 'custom' | 'register_bonus' | 'festival_bonus';
  category: 'points' | 'subsidy';
  description: string;
  pointsReward: number;
  maxParticipants?: number;
  currentParticipants: number;
  status: 'draft' | 'active' | 'paused' | 'ended';
  startDate: string;
  endDate: string;
  rules: string[];
  conditions?: string[];
  benefits?: string[];
  totalBudget?: number;
  usedBudget?: number;
  frontendVisible?: boolean;
  displayOrder?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface ApiResponse<T> {
  status: 'success' | 'error';
  data: T;
  message?: string;
  count?: number;
}

// 获取前端展示的活跃活动
export async function getActiveActivities(): Promise<PointsActivity[]> {
  try {
    const response = await apiGet<ApiResponse<PointsActivity[]>>(
      `${API_ENDPOINTS.activities.list}?status=active&frontend_visible=true`
    );
    
    if (response.status === 'success') {
      return response.data.sort((a, b) => (a.displayOrder || 999) - (b.displayOrder || 999));
    }
    
    throw new Error(response.message || '获取活动失败');
  } catch (error) {
    console.error('Failed to fetch active activities:', error);
    return [];
  }
}

// 获取管理后台的所有活动
export async function getAllActivities(): Promise<PointsActivity[]> {
  try {
    const response = await apiGet<ApiResponse<PointsActivity[]>>(
      API_ENDPOINTS.activities.list
    );
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '获取活动失败');
  } catch (error) {
    console.error('Failed to fetch all activities:', error);
    return [];
  }
}

// 按分类获取活动
export async function getActivitiesByCategory(category: 'points' | 'subsidy'): Promise<PointsActivity[]> {
  try {
    const response = await apiGet<ApiResponse<PointsActivity[]>>(
      `${API_ENDPOINTS.activities.list}?category=${category}`
    );
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '获取活动失败');
  } catch (error) {
    console.error(`Failed to fetch ${category} activities:`, error);
    return [];
  }
}

// 创建新活动
export async function createActivity(activity: Omit<PointsActivity, 'id' | 'createdAt' | 'updatedAt' | 'currentParticipants'>): Promise<PointsActivity> {
  try {
    const response = await apiPost<ApiResponse<PointsActivity>>(
      API_ENDPOINTS.activities.create,
      {
        ...activity,
        currentParticipants: 0
      }
    );
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '创建活动失败');
  } catch (error) {
    console.error('Failed to create activity:', error);
    throw error;
  }
}

// 更新活动
export async function updateActivity(id: string, updates: Partial<PointsActivity>): Promise<PointsActivity> {
  try {
    const response = await apiPut<ApiResponse<PointsActivity>>(
      `${API_ENDPOINTS.activities.update}/${id}`,
      updates
    );
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '更新活动失败');
  } catch (error) {
    console.error('Failed to update activity:', error);
    throw error;
  }
}

// 更新活动状态
export async function updateActivityStatus(id: string, status: PointsActivity['status']): Promise<PointsActivity> {
  try {
    const response = await apiPut<ApiResponse<PointsActivity>>(
      `${API_ENDPOINTS.activities.updateStatus}/${id}`,
      { status }
    );
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '更新活动状态失败');
  } catch (error) {
    console.error('Failed to update activity status:', error);
    throw error;
  }
}

// 删除活动
export async function deleteActivity(id: string): Promise<void> {
  try {
    const response = await apiDelete<ApiResponse<null>>(
      `${API_ENDPOINTS.activities.delete}/${id}`
    );
    
    if (response.status !== 'success') {
      throw new Error(response.message || '删除活动失败');
    }
  } catch (error) {
    console.error('Failed to delete activity:', error);
    throw error;
  }
}

// 获取单个活动详情
export async function getActivityById(id: string): Promise<PointsActivity | null> {
  try {
    const response = await apiGet<ApiResponse<PointsActivity>>(
      `${API_ENDPOINTS.activities.detail}/${id}`
    );
    
    if (response.status === 'success') {
      return response.data;
    }
    
    return null;
  } catch (error) {
    console.error('Failed to fetch activity:', error);
    return null;
  }
}
