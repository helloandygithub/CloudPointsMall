// 国补上云管理API客户端（完全基于积分管理的成功方案）

import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api';

// 数据类型定义（基于积分管理的简洁模式）
export interface CloudSubsidyActivity {
  id: string;
  title: string;
  description: string;
  cloudProvider: string;
  serviceType: string;
  subsidyRateMin: number; // 最小补贴比例
  subsidyRateMax: number; // 最大补贴比例
  maxSubsidyAmount: number;
  eligibilityRules: string[];
  requiredDocuments: string[];
  applicationDeadline: string;
  jumpUrl?: string; // 国补专属下单链接
  status: 'active' | 'inactive' | 'expired';
  participantCount: number;
  totalSubsidyPaid: number;
  createdAt: string;
  updatedAt: string;
}

export interface BackendCloudSubsidyActivity {
  id: string;
  title: string;
  description: string;
  cloudProvider: string;
  serviceType: string;
  subsidyRateMin: number; // 最小补贴比例
  subsidyRateMax: number; // 最大补贴比例
  maxSubsidyAmount: number;
  eligibilityRules: string;
  requiredDocuments: string;
  applicationDeadline: string;
  jumpUrl?: string; // 国补专属下单链接
  status: string;
  participantCount: number;
  totalSubsidyPaid: number;
  createdAt: string;
  updatedAt: string;
}

export interface CloudSubsidyStats {
  total: number;
  active: number;
  inactive: number;
  expired: number;
  totalParticipants: number;
  totalSubsidyPaid: number;
}

// 数据转换函数（基于积分管理的转换模式）
function transformBackendCloudSubsidyActivity(backendActivity: BackendCloudSubsidyActivity): CloudSubsidyActivity {
  return {
    id: backendActivity.id,
    title: backendActivity.title,
    description: backendActivity.description,
    cloudProvider: backendActivity.cloudProvider,
    serviceType: backendActivity.serviceType,
    subsidyRateMin: backendActivity.subsidyRateMin,
    subsidyRateMax: backendActivity.subsidyRateMax,
    maxSubsidyAmount: backendActivity.maxSubsidyAmount,
    eligibilityRules: Array.isArray(backendActivity.eligibilityRules) 
      ? backendActivity.eligibilityRules 
      : (backendActivity.eligibilityRules ? JSON.parse(backendActivity.eligibilityRules) : []),
    requiredDocuments: Array.isArray(backendActivity.requiredDocuments) 
      ? backendActivity.requiredDocuments 
      : (backendActivity.requiredDocuments ? JSON.parse(backendActivity.requiredDocuments) : []),
    applicationDeadline: backendActivity.applicationDeadline,
    jumpUrl: backendActivity.jumpUrl,
    status: backendActivity.status as 'active' | 'inactive' | 'expired',
    participantCount: backendActivity.participantCount,
    totalSubsidyPaid: backendActivity.totalSubsidyPaid,
    createdAt: backendActivity.createdAt,
    updatedAt: backendActivity.updatedAt
  };
}

// 获取国补上云活动列表（完全按照积分管理的经典模式）
export async function fetchCloudSubsidyActivitiesFromAPI(
  status?: string,
  cloudProvider?: string,
  search?: string
): Promise<CloudSubsidyActivity[]> {
  try {
    console.log('🔄 Fetching cloud subsidy activities from API...');
    
    // 构建查询参数
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (cloudProvider) params.append('cloudProvider', cloudProvider);
    if (search) params.append('search', search);
    
    const url = params.toString() ? 
      `${API_ENDPOINTS.cloudSubsidy.list}?${params.toString()}` : 
      API_ENDPOINTS.cloudSubsidy.list;
    
    const response = await apiGet<{
      status: string;
      data: BackendCloudSubsidyActivity[];
      count: number;
    }>(url);
    
    console.log('✅ Cloud subsidy activities API response:', response);
    
    if (response.status === 'success' && response.data) {
      const transformedActivities = response.data.map(transformBackendCloudSubsidyActivity);
      console.log('✅ Transformed cloud subsidy activities:', transformedActivities);
      return transformedActivities;
    }
    
    console.warn('⚠️ Cloud subsidy activities API response not successful:', response);
    return [];
  } catch (error) {
    console.error('❌ Failed to fetch cloud subsidy activities from API:', error);
    return [];
  }
}

// 创建国补上云活动（完全按照积分管理的经典模式）
export async function createCloudSubsidyActivityAPI(activityData: {
  title: string;
  description: string;
  cloudProvider: string;
  serviceType: string;
  subsidyRateMin: number; // 最小补贴比例
  subsidyRateMax: number; // 最大补贴比例
  maxSubsidyAmount: number;
  eligibilityRules: string[];
  requiredDocuments: string[];
  applicationDeadline: string;
  jumpUrl?: string; // 国补专属下单链接
}): Promise<BackendCloudSubsidyActivity> {
  try {
    console.log('🆕 Creating cloud subsidy activity via API:', activityData);
    
    const response = await apiPost<{
      status: string;
      data: BackendCloudSubsidyActivity;
      message: string;
    }>(API_ENDPOINTS.cloudSubsidy.create, activityData);

    console.log('✅ Cloud subsidy activity created successfully:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '创建国补上云活动失败');
  } catch (error) {
    console.error('❌ Failed to create cloud subsidy activity:', error);
    throw error;
  }
}

// 更新国补上云活动（扩展积分管理的更新模式）
export async function updateCloudSubsidyActivityAPI(
  id: string,
  updateData: Partial<{
    title: string;
    description: string;
    cloudProvider: string;
    serviceType: string;
    subsidyRate: number;
    maxSubsidyAmount: number;
    eligibilityRules: string[];
    requiredDocuments: string[];
    applicationDeadline: string;
    status: 'active' | 'inactive' | 'expired';
  }>
): Promise<BackendCloudSubsidyActivity> {
  try {
    console.log('📝 Updating cloud subsidy activity via API:', id, updateData);
    
    const response = await apiPut<{
      status: string;
      data: BackendCloudSubsidyActivity;
      message: string;
    }>(API_ENDPOINTS.cloudSubsidy.update(id), updateData);

    console.log('✅ Cloud subsidy activity updated successfully:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '更新国补上云活动失败');
  } catch (error) {
    console.error('❌ Failed to update cloud subsidy activity:', error);
    throw error;
  }
}

// 切换活动状态（扩展状态管理）
export async function toggleCloudSubsidyActivityStatusAPI(id: string): Promise<BackendCloudSubsidyActivity> {
  try {
    console.log('🔄 Toggling cloud subsidy activity status via API:', id);
    
    const response = await apiPut<{
      status: string;
      data: BackendCloudSubsidyActivity;
      message: string;
    }>(API_ENDPOINTS.cloudSubsidy.toggleStatus(id), {});

    console.log('✅ Cloud subsidy activity status toggled successfully:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '切换活动状态失败');
  } catch (error) {
    console.error('❌ Failed to toggle activity status:', error);
    throw error;
  }
}

// 删除国补上云活动（完全按照积分管理的经典模式）
export async function deleteCloudSubsidyActivityAPI(id: string): Promise<void> {
  try {
    console.log('🗑️ Deleting cloud subsidy activity via API:', id);
    
    const response = await apiDelete<{
      status: string;
      message: string;
    }>(API_ENDPOINTS.cloudSubsidy.delete(id));

    console.log('✅ Cloud subsidy activity deleted successfully:', response);
    
    if (response.status !== 'success') {
      throw new Error(response.message || '删除国补上云活动失败');
    }
  } catch (error) {
    console.error('❌ Failed to delete cloud subsidy activity:', error);
    throw error;
  }
}

// 获取国补上云活动统计（扩展功能）
export async function fetchCloudSubsidyStatsFromAPI(): Promise<CloudSubsidyStats> {
  try {
    console.log('📊 Fetching cloud subsidy stats from API...');
    
    const response = await apiGet(API_ENDPOINTS.cloudSubsidy.stats) as any;
    console.log('✅ Cloud subsidy stats API response:', response);
    
    return response.data;
  } catch (error: any) {
    console.error('❌ Error fetching cloud subsidy stats:', error);
    throw new Error(error.message || '获取国补上云统计数据失败');
  }
}

// 国补申请相关接口
export interface CloudSubsidyApplication {
  id: string;
  activityId: string;
  activityTitle: string;
  cloudProvider: string;
  serviceType: string;
  userId: string;
  userName?: string;
  userPhone?: string;
  orderNumber: string;
  orderAmount?: number;
  status: 'pending' | 'approved' | 'rejected';
  adminNotes?: string;
  subsidyAmount?: number;
  pointsAwarded?: number;
  createdAt: string;
  updatedAt: string;
}

// 提交国补申请
export async function createCloudSubsidyApplicationAPI(applicationData: {
  activityId: string;
  orderNumber: string;
  orderAmount?: number;
  userId: string;
  userName?: string;
  userPhone?: string;
}): Promise<CloudSubsidyApplication> {
  try {
    console.log('🔄 Creating cloud subsidy application via API:', applicationData);
    
    const response = await apiPost(`http://localhost:3001/api/cloud-subsidy/applications`, applicationData) as any;
    console.log('✅ Cloud subsidy application API response:', response);
    
    return response.data;
  } catch (error: any) {
    console.error('❌ Error creating cloud subsidy application:', error);
    throw new Error(error.message || '提交国补申请失败');
  }
}

// 数据转换函数：将API返回的下划线格式转换为驼峰格式
function transformApplicationData(apiData: any): CloudSubsidyApplication {
  return {
    id: apiData.id,
    activityId: apiData.activity_id,
    activityTitle: apiData.activity_title,
    cloudProvider: apiData.cloud_provider,
    serviceType: apiData.service_type,
    userId: apiData.user_id,
    userName: apiData.user_name,
    userPhone: apiData.user_phone,
    orderNumber: apiData.order_number,
    orderAmount: apiData.order_amount ? parseFloat(apiData.order_amount) : undefined,
    status: apiData.status,
    adminNotes: apiData.admin_notes,
    subsidyAmount: apiData.subsidy_amount ? parseFloat(apiData.subsidy_amount) : undefined,
    pointsAwarded: apiData.points_awarded,
    createdAt: apiData.created_at,
    updatedAt: apiData.updated_at
  };
}

// 获取用户的国补申请列表
export async function getUserCloudSubsidyApplicationsAPI(userId: string): Promise<CloudSubsidyApplication[]> {
  try {
    console.log('🔄 Fetching user cloud subsidy applications via API:', userId);
    
    const response = await apiGet(`http://localhost:3001/api/cloud-subsidy/applications/user/${userId}`) as any;
    console.log('✅ User cloud subsidy applications API response:', response);
    
    // 转换数据格式
    if (response.data && Array.isArray(response.data)) {
      return response.data.map(transformApplicationData);
    }
    
    return response.data;
  } catch (error: any) {
    console.error('❌ Error fetching user cloud subsidy applications:', error);
    throw new Error(error.message || '获取用户国补申请失败');
  }
}

// 获取所有国补申请列表（管理后台用）
export async function getAllCloudSubsidyApplicationsAPI(params?: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}): Promise<any> {
  try {
    console.log('🔄 Fetching all cloud subsidy applications via API:', params);
    
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);
    if (params?.search) queryParams.append('search', params.search);
    
    const url = `http://localhost:3001/api/cloud-subsidy/applications${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    const response = await apiGet(url) as any;
    console.log('✅ All cloud subsidy applications API response:', response);
    
    // 转换数据格式
    if (response.data && Array.isArray(response.data)) {
      response.data = response.data.map(transformApplicationData);
    }
    
    return response;
  } catch (error: any) {
    console.error('❌ Error fetching all cloud subsidy applications:', error);
    throw new Error(error.message || '获取国补申请列表失败');
  }
}

// 更新国补申请状态（管理后台用）
export async function updateCloudSubsidyApplicationAPI(id: string, updateData: {
  status?: 'pending' | 'approved' | 'rejected';
  adminNotes?: string;
  subsidyAmount?: number;
  pointsAwarded?: number;
}): Promise<CloudSubsidyApplication> {
  try {
    console.log('🔄 Updating cloud subsidy application via API:', id, updateData);
    
    const response = await apiPost(`http://localhost:3001/api/cloud-subsidy/applications/${id}/update`, updateData) as any;
    console.log('✅ Cloud subsidy application update API response:', response);
    
    return response.data;
  } catch (error: any) {
    console.error('❌ Error updating cloud subsidy application:', error);
    throw new Error(error.message || '更新国补申请状态失败');
  }
}
