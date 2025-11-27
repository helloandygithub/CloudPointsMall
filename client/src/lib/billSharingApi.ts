// 晒单领积分管理API客户端（完全基于积分管理的成功方案）

import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api';

// 数据类型定义（基于积分管理的简洁模式）
export interface BillSharingActivity {
  id: string;
  title: string;
  description: string;
  billType: string;
  subsidyPerBill: number;
  maxBillsPerUser: number;
  verificationRules: string[];
  sharingPlatforms: string[];
  startDate: string;
  endDate: string;
  status: 'active' | 'inactive' | 'expired';
  participantCount: number;
  totalBillsShared: number;
  totalSubsidyPaid: number;
  createdAt: string;
  updatedAt: string;
}

export interface BackendBillSharingActivity {
  id: string;
  title: string;
  description: string;
  billType: string;
  subsidyPerBill: number;
  maxBillsPerUser: number;
  verificationRules: string;
  sharingPlatforms: string;
  startDate: string;
  endDate: string;
  status: string;
  participantCount: number;
  totalBillsShared: number;
  totalSubsidyPaid: number;
  createdAt: string;
  updatedAt: string;
}

export interface BillSharingStats {
  total: number;
  active: number;
  inactive: number;
  expired: number;
  totalParticipants: number;
  totalBillsShared: number;
  totalSubsidyPaid: number;
}

// 数据转换函数（基于积分管理的转换模式）
function transformBackendBillSharingActivity(backendActivity: BackendBillSharingActivity): BillSharingActivity {
  return {
    id: backendActivity.id,
    title: backendActivity.title,
    description: backendActivity.description,
    billType: backendActivity.billType,
    subsidyPerBill: backendActivity.subsidyPerBill,
    maxBillsPerUser: backendActivity.maxBillsPerUser,
    verificationRules: backendActivity.verificationRules ? JSON.parse(backendActivity.verificationRules) : [],
    sharingPlatforms: backendActivity.sharingPlatforms ? JSON.parse(backendActivity.sharingPlatforms) : [],
    startDate: backendActivity.startDate,
    endDate: backendActivity.endDate,
    status: backendActivity.status as 'active' | 'inactive' | 'expired',
    participantCount: backendActivity.participantCount,
    totalBillsShared: backendActivity.totalBillsShared,
    totalSubsidyPaid: backendActivity.totalSubsidyPaid,
    createdAt: backendActivity.createdAt,
    updatedAt: backendActivity.updatedAt
  };
}

// 获取晒账单活动列表（完全按照积分管理的经典模式）
export async function fetchBillSharingActivitiesFromAPI(
  status?: string,
  billType?: string,
  search?: string
): Promise<BillSharingActivity[]> {
  try {
    console.log('🔄 Fetching bill sharing activities from API...');
    
    // 构建查询参数
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (billType) params.append('billType', billType);
    if (search) params.append('search', search);
    
    const url = params.toString() ? 
      `${API_ENDPOINTS.billSharing.list}?${params.toString()}` : 
      API_ENDPOINTS.billSharing.list;
    
    const response = await apiGet<{
      status: string;
      data: BackendBillSharingActivity[];
      count: number;
    }>(url);
    
    console.log('✅ Bill sharing activities API response:', response);
    
    if (response.status === 'success' && response.data) {
      const transformedActivities = response.data.map(transformBackendBillSharingActivity);
      console.log('✅ Transformed bill sharing activities:', transformedActivities);
      return transformedActivities;
    }
    
    console.warn('⚠️ Bill sharing activities API response not successful:', response);
    return [];
  } catch (error) {
    console.error('❌ Failed to fetch bill sharing activities from API:', error);
    return [];
  }
}

// 创建晒账单活动（完全按照积分管理的经典模式）
export async function createBillSharingActivityAPI(activityData: {
  title: string;
  description: string;
  billType: string;
  subsidyPerBill: number;
  maxBillsPerUser: number;
  verificationRules: string[];
  sharingPlatforms: string[];
  startDate: string;
  endDate: string;
}): Promise<BackendBillSharingActivity> {
  try {
    console.log('🆕 Creating bill sharing activity via API:', activityData);
    
    const response = await apiPost<{
      status: string;
      data: BackendBillSharingActivity;
      message: string;
    }>(API_ENDPOINTS.billSharing.create, activityData);

    console.log('✅ Bill sharing activity created successfully:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '创建晒账单活动失败');
  } catch (error) {
    console.error('❌ Failed to create bill sharing activity:', error);
    throw error;
  }
}

// 更新晒账单活动（扩展积分管理的更新模式）
export async function updateBillSharingActivityAPI(
  id: string,
  updateData: Partial<{
    title: string;
    description: string;
    billType: string;
    subsidyPerBill: number;
    maxBillsPerUser: number;
    verificationRules: string[];
    sharingPlatforms: string[];
    startDate: string;
    endDate: string;
    status: 'active' | 'inactive' | 'expired';
  }>
): Promise<BackendBillSharingActivity> {
  try {
    console.log('📝 Updating bill sharing activity via API:', id, updateData);
    
    const response = await apiPut<{
      status: string;
      data: BackendBillSharingActivity;
      message: string;
    }>(API_ENDPOINTS.billSharing.update(id), updateData);

    console.log('✅ Bill sharing activity updated successfully:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '更新晒账单活动失败');
  } catch (error) {
    console.error('❌ Failed to update bill sharing activity:', error);
    throw error;
  }
}

// 切换活动状态（扩展状态管理）
export async function toggleBillSharingActivityStatusAPI(id: string): Promise<BackendBillSharingActivity> {
  try {
    console.log('🔄 Toggling bill sharing activity status via API:', id);
    
    const response = await apiPut<{
      status: string;
      data: BackendBillSharingActivity;
      message: string;
    }>(API_ENDPOINTS.billSharing.toggleStatus(id), {});

    console.log('✅ Bill sharing activity status toggled successfully:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '切换活动状态失败');
  } catch (error) {
    console.error('❌ Failed to toggle activity status:', error);
    throw error;
  }
}

// 删除晒账单活动（完全按照积分管理的经典模式）
export async function deleteBillSharingActivityAPI(id: string): Promise<void> {
  try {
    console.log('🗑️ Deleting bill sharing activity via API:', id);
    
    const response = await apiDelete<{
      status: string;
      message: string;
    }>(API_ENDPOINTS.billSharing.delete(id));

    console.log('✅ Bill sharing activity deleted successfully:', response);
    
    if (response.status !== 'success') {
      throw new Error(response.message || '删除晒账单活动失败');
    }
  } catch (error) {
    console.error('❌ Failed to delete bill sharing activity:', error);
    throw error;
  }
}

// 获取晒账单活动统计（扩展功能）
export async function fetchBillSharingStatsFromAPI(): Promise<BillSharingStats> {
  try {
    console.log('📊 Fetching bill sharing stats from API...');
    
    const response = await apiGet<{
      status: string;
      data: BillSharingStats;
    }>(API_ENDPOINTS.billSharing.stats);
    
    console.log('✅ Bill sharing stats API response:', response);
    
    if (response.status === 'success' && response.data) {
      return response.data;
    }
    
    throw new Error('获取晒账单活动统计失败');
  } catch (error) {
    console.error('❌ Failed to fetch bill sharing stats from API:', error);
    throw error;
  }
}
