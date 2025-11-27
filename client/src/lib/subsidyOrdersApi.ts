// 补贴申请订单API客户端（完全基于积分管理的成功方案）

import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/api';

// 数据类型定义（基于积分管理的简洁模式）
export interface SubsidyApplicationOrder {
  id: string;
  userId: string;
  userName: string;
  subsidyActivityId: string;
  subsidyActivityTitle: string;
  requestedAmount: number;
  applicationReason: string;
  supportingDocuments: string[];
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  reviewerComment?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BackendSubsidyOrder {
  id: string;
  userId: string;
  userName: string;
  subsidyActivityId: string;
  subsidyActivityTitle: string;
  requestedAmount: number;
  applicationReason: string;
  supportingDocuments: string;
  status: string;
  reviewerComment?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubsidyOrderStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  paid: number;
  totalAmount: number;
  pendingAmount: number;
  approvedAmount: number;
  paidAmount: number;
}

// 数据转换函数（基于积分管理的转换模式）
function transformBackendSubsidyOrder(backendOrder: BackendSubsidyOrder): SubsidyApplicationOrder {
  return {
    id: backendOrder.id,
    userId: backendOrder.userId,
    userName: backendOrder.userName,
    subsidyActivityId: backendOrder.subsidyActivityId,
    subsidyActivityTitle: backendOrder.subsidyActivityTitle,
    requestedAmount: backendOrder.requestedAmount,
    applicationReason: backendOrder.applicationReason,
    supportingDocuments: backendOrder.supportingDocuments ? JSON.parse(backendOrder.supportingDocuments) : [],
    status: backendOrder.status as 'pending' | 'approved' | 'rejected' | 'paid',
    reviewerComment: backendOrder.reviewerComment,
    reviewedAt: backendOrder.reviewedAt,
    reviewedBy: backendOrder.reviewedBy,
    createdAt: backendOrder.createdAt,
    updatedAt: backendOrder.updatedAt
  };
}

// 获取补贴申请订单列表（完全按照积分管理的经典模式）
export async function fetchSubsidyOrdersFromAPI(
  status?: string,
  userId?: string,
  search?: string
): Promise<SubsidyApplicationOrder[]> {
  try {
    console.log('🔄 Fetching subsidy orders from API...');
    
    // 构建查询参数
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (userId) params.append('userId', userId);
    if (search) params.append('search', search);
    
    const url = params.toString() ? 
      `${API_ENDPOINTS.subsidyOrders.list}?${params.toString()}` : 
      API_ENDPOINTS.subsidyOrders.list;
    
    const response = await apiGet<{
      status: string;
      data: BackendSubsidyOrder[];
      count: number;
    }>(url);
    
    console.log('✅ Subsidy orders API response:', response);
    
    if (response.status === 'success' && response.data) {
      const transformedOrders = response.data.map(transformBackendSubsidyOrder);
      console.log('✅ Transformed subsidy orders:', transformedOrders);
      return transformedOrders;
    }
    
    console.warn('⚠️ Subsidy orders API response not successful:', response);
    return [];
  } catch (error) {
    console.error('❌ Failed to fetch subsidy orders from API:', error);
    return [];
  }
}

// 创建补贴申请订单（完全按照积分管理的经典模式）
export async function createSubsidyOrderAPI(orderData: {
  userId: string;
  userName: string;
  subsidyActivityId: string;
  subsidyActivityTitle: string;
  requestedAmount: number;
  applicationReason: string;
  supportingDocuments?: string[];
}): Promise<BackendSubsidyOrder> {
  try {
    console.log('🆕 Creating subsidy order via API:', orderData);
    
    const response = await apiPost<{
      status: string;
      data: BackendSubsidyOrder;
      message: string;
    }>(API_ENDPOINTS.subsidyOrders.create, orderData);

    console.log('✅ Subsidy order created successfully:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '创建补贴申请订单失败');
  } catch (error) {
    console.error('❌ Failed to create subsidy order:', error);
    throw error;
  }
}

// 更新补贴申请订单状态（扩展积分管理的更新模式）
export async function updateSubsidyOrderAPI(
  id: string,
  updateData: {
    status?: 'pending' | 'approved' | 'rejected' | 'paid';
    reviewerComment?: string;
    reviewedBy?: string;
  }
): Promise<BackendSubsidyOrder> {
  try {
    console.log('📝 Updating subsidy order via API:', id, updateData);
    
    const response = await apiPut<{
      status: string;
      data: BackendSubsidyOrder;
      message: string;
    }>(API_ENDPOINTS.subsidyOrders.update(id), updateData);

    console.log('✅ Subsidy order updated successfully:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '更新补贴申请订单失败');
  } catch (error) {
    console.error('❌ Failed to update subsidy order:', error);
    throw error;
  }
}

// 批准补贴申请订单（扩展状态管理）
export async function approveSubsidyOrderAPI(
  id: string,
  reviewerComment?: string,
  reviewedBy?: string
): Promise<BackendSubsidyOrder> {
  try {
    console.log('✅ Approving subsidy order via API:', id);
    
    const response = await apiPut<{
      status: string;
      data: BackendSubsidyOrder;
      message: string;
    }>(API_ENDPOINTS.subsidyOrders.approve(id), { reviewerComment, reviewedBy });

    console.log('✅ Subsidy order approved successfully:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '批准补贴申请订单失败');
  } catch (error) {
    console.error('❌ Failed to approve subsidy order:', error);
    throw error;
  }
}

// 拒绝补贴申请订单（扩展状态管理）
export async function rejectSubsidyOrderAPI(
  id: string,
  reviewerComment?: string,
  reviewedBy?: string
): Promise<BackendSubsidyOrder> {
  try {
    console.log('❌ Rejecting subsidy order via API:', id);
    
    const response = await apiPut<{
      status: string;
      data: BackendSubsidyOrder;
      message: string;
    }>(API_ENDPOINTS.subsidyOrders.reject(id), { reviewerComment, reviewedBy });

    console.log('✅ Subsidy order rejected successfully:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '拒绝补贴申请订单失败');
  } catch (error) {
    console.error('❌ Failed to reject subsidy order:', error);
    throw error;
  }
}

// 标记为已支付（扩展状态管理）
export async function markSubsidyOrderAsPaidAPI(
  id: string,
  reviewedBy?: string
): Promise<BackendSubsidyOrder> {
  try {
    console.log('💰 Marking subsidy order as paid via API:', id);
    
    const response = await apiPut<{
      status: string;
      data: BackendSubsidyOrder;
      message: string;
    }>(API_ENDPOINTS.subsidyOrders.pay(id), { reviewedBy });

    console.log('✅ Subsidy order marked as paid successfully:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '标记支付失败');
  } catch (error) {
    console.error('❌ Failed to mark subsidy order as paid:', error);
    throw error;
  }
}

// 删除补贴申请订单（完全按照积分管理的经典模式）
export async function deleteSubsidyOrderAPI(id: string): Promise<void> {
  try {
    console.log('🗑️ Deleting subsidy order via API:', id);
    
    const response = await apiDelete<{
      status: string;
      message: string;
    }>(API_ENDPOINTS.subsidyOrders.delete(id));

    console.log('✅ Subsidy order deleted successfully:', response);
    
    if (response.status !== 'success') {
      throw new Error(response.message || '删除补贴申请订单失败');
    }
  } catch (error) {
    console.error('❌ Failed to delete subsidy order:', error);
    throw error;
  }
}

// 获取补贴申请订单统计（扩展功能）
export async function fetchSubsidyOrderStatsFromAPI(): Promise<SubsidyOrderStats> {
  try {
    console.log('📊 Fetching subsidy order stats from API...');
    
    const response = await apiGet<{
      status: string;
      data: SubsidyOrderStats;
    }>(API_ENDPOINTS.subsidyOrders.stats);
    
    console.log('✅ Subsidy order stats API response:', response);
    
    if (response.status === 'success' && response.data) {
      return response.data;
    }
    
    throw new Error('获取补贴申请订单统计失败');
  } catch (error) {
    console.error('❌ Failed to fetch subsidy order stats from API:', error);
    throw error;
  }
}
