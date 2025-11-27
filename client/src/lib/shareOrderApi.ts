import { apiPost, apiGet } from './api';

// 晒单申请接口定义
export interface ShareOrderApplication {
  id: string;
  merchantName: string;
  userId?: string;
  userName?: string;
  userPhone?: string;
  amount?: number;
  proofImageUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNotes?: string;
  pointsAwarded?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShareOrderStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  total_points_awarded: number;
}

// 创建晒单申请
export async function createShareOrderApplicationAPI(formData: FormData): Promise<ShareOrderApplication> {
  console.log('🔄 Creating share order application...');
  
  try {
    const response = await fetch('http://localhost:3001/api/share-order/create', {
      method: 'POST',
      body: formData, // 直接发送FormData，不设置Content-Type
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.status === 'success') {
      console.log('✅ Share order application created successfully');
      return result.data;
    } else {
      throw new Error(result.message || '创建晒单申请失败');
    }
  } catch (error: any) {
    console.error('❌ Error creating share order application:', error);
    throw error;
  }
}

// 获取晒单申请列表（管理后台用）
export async function getShareOrderApplicationsAPI(params?: {
  status?: string;
  page?: number;
  limit?: number;
}): Promise<{
  data: ShareOrderApplication[];
  count: number;
  total: number;
  page: number;
  totalPages: number;
}> {
  console.log('🔄 Fetching share order applications from API...');
  
  try {
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const url = `http://localhost:3001/api/share-order/list${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    const response = await apiGet(url);
    
    if (response.status === 'success') {
      console.log('✅ Share order applications API response:', response);
      return {
        data: response.data,
        count: response.count,
        total: response.total,
        page: response.page,
        totalPages: response.totalPages
      };
    } else {
      throw new Error(response.message || '获取晒单申请失败');
    }
  } catch (error: any) {
    console.error('❌ Error fetching share order applications:', error);
    throw error;
  }
}

// 获取用户的晒单申请历史
export async function getUserShareOrderApplicationsAPI(userId: string): Promise<ShareOrderApplication[]> {
  console.log(`🔄 Fetching share order applications for user: ${userId}`);
  
  try {
    const response = await apiGet(`http://localhost:3001/api/share-order/user/${userId}`);
    
    if (response.status === 'success') {
      console.log('✅ User share order applications API response:', response);
      return response.data;
    } else {
      throw new Error(response.message || '获取用户晒单申请失败');
    }
  } catch (error: any) {
    console.error('❌ Error fetching user share order applications:', error);
    throw error;
  }
}

// 更新晒单申请状态（管理后台用）
export async function updateShareOrderApplicationAPI(
  id: string,
  updateData: {
    status?: 'pending' | 'approved' | 'rejected';
    adminNotes?: string;
    pointsAwarded?: number;
    admin_notes?: string;
    points_awarded?: number;
  }
): Promise<ShareOrderApplication> {
  console.log(`🔄 Updating share order application ${id}:`, updateData);
  
  try {
    const response = await apiPost(`http://localhost:3001/api/share-order/update/${id}`, updateData);
    
    if (response.status === 'success') {
      console.log('✅ Share order application updated successfully');
      return response.data;
    } else {
      throw new Error(response.message || '更新晒单申请失败');
    }
  } catch (error: any) {
    console.error('❌ Error updating share order application:', error);
    throw error;
  }
}

// 获取晒单申请统计数据
export async function getShareOrderStatsAPI(): Promise<ShareOrderStats> {
  console.log('📊 Fetching share order stats from API...');
  
  try {
    const response = await apiGet('http://localhost:3001/api/share-order/stats');
    
    if (response.status === 'success') {
      console.log('✅ Share order stats API response:', response);
      return response.data;
    } else {
      throw new Error(response.message || '获取晒单申请统计失败');
    }
  } catch (error: any) {
    console.error('❌ Error fetching share order stats:', error);
    throw error;
  }
}
