// 补贴活动API客户端
import { API_ENDPOINTS, apiGet } from '@/lib/api';

// 后端补贴活动数据接口
export interface BackendSubsidyActivity {
  id: string;
  title: string;
  bannerImg: string;
  description: string;
  subsidyAmount: string;
  originalPrice: string;
  subsidyPrice: string;
  category: string;
  eligibilityRules: string[];
  requiredDocuments: string[];
  applicationDeadline?: string;
  maxParticipants?: number;
  currentParticipants: number;
  status: string;
  sort: number;
  createdAt: string;
  updatedAt?: string;
}

// 前端补贴活动数据接口
export interface SubsidyActivity {
  id: string;
  title: string;
  bannerImg: string;
  description: string;
  subsidyAmount: number;
  originalPrice: number;
  subsidyPrice: number;
  category: string;
  eligibilityRules: string[];
  requiredDocuments: string[];
  applicationDeadline?: string;
  maxParticipants?: number;
  currentParticipants: number;
  status: 'ongoing' | 'ended';
  sort: number;
  createdAt: string;
  updatedAt?: string;
  // 计算字段
  discountPercentage: number; // 折扣百分比
  isAvailable: boolean; // 是否可申请
}

// 转换后端数据到前端格式
function transformBackendSubsidyActivity(backendActivity: BackendSubsidyActivity): SubsidyActivity {
  const originalPrice = parseFloat(backendActivity.originalPrice) || 0;
  const subsidyPrice = parseFloat(backendActivity.subsidyPrice) || 0;
  const discountPercentage = originalPrice > 0 ? Math.round(((originalPrice - subsidyPrice) / originalPrice) * 100) : 0;
  
  return {
    id: backendActivity.id,
    title: backendActivity.title,
    bannerImg: backendActivity.bannerImg,
    description: backendActivity.description,
    subsidyAmount: parseFloat(backendActivity.subsidyAmount) || 0,
    originalPrice,
    subsidyPrice,
    category: backendActivity.category,
    eligibilityRules: backendActivity.eligibilityRules,
    requiredDocuments: backendActivity.requiredDocuments,
    applicationDeadline: backendActivity.applicationDeadline,
    maxParticipants: backendActivity.maxParticipants,
    currentParticipants: backendActivity.currentParticipants,
    status: backendActivity.status === 'ongoing' ? 'ongoing' : 'ended',
    sort: backendActivity.sort,
    createdAt: backendActivity.createdAt,
    updatedAt: backendActivity.updatedAt,
    discountPercentage,
    isAvailable: backendActivity.status === 'ongoing' && 
                 (!backendActivity.maxParticipants || backendActivity.currentParticipants < backendActivity.maxParticipants) &&
                 (!backendActivity.applicationDeadline || new Date(backendActivity.applicationDeadline) > new Date())
  };
}

// 获取补贴活动列表
export async function fetchSubsidyActivitiesFromAPI(): Promise<SubsidyActivity[]> {
  try {
    console.log('🔄 Fetching subsidy activities from API...');
    const response = await apiGet<{
      status: string;
      data: any[];
      count: number;
    }>(API_ENDPOINTS.subsidyActivities.list);
    
    console.log('✅ Subsidy activities API response:', response);
    
    if (response.status === 'success' && response.data) {
      // 完全按照积分活动的经典模式：简单的数据转换
      const transformedActivities = response.data.map((activity: any) => {
        // 从rewardPoints中解析补贴金额
        const subsidyAmountMatch = activity.rewardPoints?.match(/¥(\d+)/);
        const subsidyAmount = subsidyAmountMatch ? parseInt(subsidyAmountMatch[1]) : 1000;
        const originalPrice = subsidyAmount * 5;
        const subsidyPrice = originalPrice - subsidyAmount;
        
        return {
          id: activity.id,
          title: activity.title.replace('[补贴活动] ', ''),
          bannerImg: activity.bannerImg,
          description: activity.guideText,
          subsidyAmount,
          originalPrice,
          subsidyPrice,
          discountPercentage: Math.round((subsidyAmount / originalPrice) * 100),
          category: '政府补贴',
          eligibilityRules: ['符合政府补贴条件'],
          requiredDocuments: ['身份证', '相关证明'],
          applicationDeadline: '2024-12-31',
          maxParticipants: 1000,
          currentParticipants: 0,
          status: activity.status === 'ongoing' ? 'ongoing' as const : 'ended' as const,
          sort: activity.sort,
          createdAt: activity.createdAt,
          updatedAt: activity.createdAt,
          isAvailable: activity.status === 'ongoing'
        };
      });
      
      console.log('✅ Transformed subsidy activities:', transformedActivities);
      return transformedActivities;
    }
    
    console.warn('⚠️ Subsidy activities API response not successful:', response);
    return [];
  } catch (error: any) {
    console.error('❌ Failed to fetch subsidy activities from API:', error);
    return [];
  }
}

// 获取可用的补贴活动
export async function getAvailableSubsidyActivities(): Promise<SubsidyActivity[]> {
  const activities = await fetchSubsidyActivitiesFromAPI();
  return activities.filter(activity => 
    activity.isAvailable
  ).sort((a, b) => a.sort - b.sort);
}

// 创建新补贴活动
export async function createSubsidyActivityAPI(activityData: {
  title: string;
  description: string;
  subsidyAmount: number;
  originalPrice: number;
  subsidyPrice: number;
  category: string;
  eligibilityRules: string[];
  requiredDocuments: string[];
  applicationDeadline?: string;
  maxParticipants?: number;
  status: 'ongoing' | 'ended';
  sort?: number;
  bannerImg?: string;
}): Promise<BackendSubsidyActivity> {
  try {
    console.log('🆕 Creating subsidy activity via API:', activityData);
    
    // 完全按照积分活动的模式：直接调用API
    const response = await fetch(API_ENDPOINTS.subsidyActivities.create, {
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
    console.log('✅ Subsidy activity created successfully:', result);
    
    if (result.status !== 'success') {
      throw new Error(result.message || '创建补贴活动失败');
    }

    // 直接返回后端数据，无需复杂转换
    return result.data;
  } catch (error) {
    console.error('❌ Failed to create subsidy activity:', error);
    throw error;
  }
}

// 获取单个补贴活动详情
export async function getSubsidyActivityAPI(id: string): Promise<BackendSubsidyActivity> {
  try {
    console.log('🔍 Getting subsidy activity detail:', id);
    
    const response = await fetch(API_ENDPOINTS.subsidyActivities.detail(id), {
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
    console.log('✅ Subsidy activity detail fetched:', result);
    
    if (result.status === 'success') {
      return result.data;
    }
    
    throw new Error(result.message || '获取补贴活动详情失败');
  } catch (error) {
    console.error('❌ Failed to get subsidy activity detail:', error);
    throw error;
  }
}

// 更新补贴活动
export async function updateSubsidyActivityAPI(id: string, updateData: {
  title?: string;
  description?: string;
  subsidyAmount?: number;
  originalPrice?: number;
  subsidyPrice?: number;
  category?: string;
  eligibilityRules?: string[];
  requiredDocuments?: string[];
  applicationDeadline?: string;
  maxParticipants?: number;
  status?: 'ongoing' | 'ended';
  sort?: number;
  bannerImg?: string;
}): Promise<BackendSubsidyActivity> {
  try {
    console.log('📝 Updating subsidy activity via API:', id, updateData);
    
    const response = await fetch(API_ENDPOINTS.subsidyActivities.update(id), {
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
    console.log('✅ Subsidy activity updated successfully:', result);
    
    if (result.status === 'success') {
      return result.data;
    }
    
    throw new Error(result.message || '更新补贴活动失败');
  } catch (error) {
    console.error('❌ Failed to update subsidy activity:', error);
    throw error;
  }
}

// 删除补贴活动
export async function deleteSubsidyActivityAPI(id: string): Promise<void> {
  try {
    console.log('🗑️ Deleting subsidy activity via API:', id);
    
    const response = await fetch(API_ENDPOINTS.subsidyActivities.delete(id), {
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
    console.log('✅ Subsidy activity deleted successfully:', result);
    
    if (result.status !== 'success') {
      throw new Error(result.message || '删除补贴活动失败');
    }
  } catch (error) {
    console.error('❌ Failed to delete subsidy activity:', error);
    throw error;
  }
}
