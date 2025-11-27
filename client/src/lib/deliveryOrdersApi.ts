import { apiGet, apiPost, apiPut } from './api';

// API配置
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

// 交付订单接口类型定义
export interface DeliveryOrder {
  id: string;
  exchangeOrderId: string;
  userId: string;
  productId: string;
  orderSn: string;
  deliverySn: string;
  productName: string;
  productType: 'physical' | 'virtual';
  deliveryMethod: 'express' | 'email' | 'auto';
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'completed' | 'failed' | 'cancelled';
  deliveryInfo: any;
  logisticsInfo?: any;
  virtualContent?: any;
  deliveryProof?: string;
  adminRemark?: string;
  userRemark?: string;
  failureReason?: string;
  createdAt: string;
  processedAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  completedAt?: string;
  updatedAt: string;
  user?: {
    nickname: string;
    mobile: string;
    email: string;
  };
  product?: {
    name?: string;
    mainImage: string;
    type?: string;
  };
}

export interface CreateDeliveryOrderDto {
  exchangeOrderId: string;
  deliveryMethod: 'express' | 'email' | 'auto';
  deliveryInfo: any;
}

export interface UpdateDeliveryStatusDto {
  status: 'processing' | 'shipped' | 'delivered' | 'completed' | 'failed' | 'cancelled';
  logisticsInfo?: any;
  virtualContent?: any;
  deliveryProof?: string;
  adminRemark?: string;
  failureReason?: string;
}

export interface DeliveryStats {
  total: number;
  today: number;
  pending: number;
  processing: number;
  shipped: number;
  delivered: number;
  completed: number;
  failed: number;
  cancelled: number;
  byMethod: {
    express: number;
    email: number;
    auto: number;
  };
  byType: {
    physical: number;
    virtual: number;
  };
}

// 创建交付订单（管理员）
export async function createDeliveryOrderAPI(dto: CreateDeliveryOrderDto): Promise<DeliveryOrder | null> {
  try {
    console.log('🚚 Creating delivery order via API:', dto);
    
    const response = await apiPost<{
      status: string;
      data: DeliveryOrder;
      message?: string;
    }>(`${API_BASE_URL}/delivery-orders/create`, dto);
    
    console.log('✅ Delivery order creation API response:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '创建交付订单失败');
  } catch (error) {
    console.error('❌ Failed to create delivery order:', error);
    throw error;
  }
}

// 获取交付订单列表（管理员）
export async function getDeliveryOrdersAPI(
  page = 1,
  limit = 20,
  status?: string,
  deliveryMethod?: string
): Promise<{
  orders: DeliveryOrder[];
  total: number;
  page: number;
  limit: number;
}> {
  try {
    console.log('🔄 Fetching delivery orders from API...');
    
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });
    
    if (status) {
      params.append('status', status);
    }
    
    if (deliveryMethod) {
      params.append('deliveryMethod', deliveryMethod);
    }
    
    const response = await apiGet<{
      status: string;
      data: DeliveryOrder[];
      total: number;
      page: number;
      limit: number;
      count: number;
    }>(`${API_BASE_URL}/delivery-orders/admin/list?${params}`);
    
    console.log('✅ Delivery orders API response:', response);
    
    if (response.status === 'success') {
      return {
        orders: response.data,
        total: response.total,
        page: response.page,
        limit: response.limit,
      };
    }
    
    throw new Error('获取交付订单失败');
  } catch (error) {
    console.error('❌ Failed to fetch delivery orders:', error);
    throw error;
  }
}

// 获取交付订单详情（管理员）
export async function getDeliveryOrderByIdAPI(id: string): Promise<DeliveryOrder | null> {
  try {
    console.log('🔍 Getting delivery order detail:', id);
    
    const response = await apiGet<{
      status: string;
      data: DeliveryOrder;
    }>(`${API_BASE_URL}/delivery-orders/admin/${id}`);
    
    console.log('✅ Delivery order detail API response:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error('获取交付订单详情失败');
  } catch (error) {
    console.error('❌ Failed to get delivery order detail:', error);
    throw error;
  }
}

// 更新交付状态（管理员）
export async function updateDeliveryStatusAPI(id: string, dto: UpdateDeliveryStatusDto): Promise<DeliveryOrder | null> {
  try {
    console.log('📦 Updating delivery status via API:', id, dto);
    
    const response = await apiPut<{
      status: string;
      data: DeliveryOrder;
      message?: string;
    }>(`${API_BASE_URL}/delivery-orders/admin/${id}/status`, dto);
    
    console.log('✅ Delivery status update API response:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '更新交付状态失败');
  } catch (error) {
    console.error('❌ Failed to update delivery status:', error);
    throw error;
  }
}

// 获取用户的交付订单
export async function getUserDeliveryOrdersAPI(
  userId: string,
  page = 1,
  limit = 20
): Promise<{
  orders: DeliveryOrder[];
  total: number;
  page: number;
  limit: number;
}> {
  try {
    console.log('🔄 Fetching user delivery orders from API:', userId);
    
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });
    
    const response = await apiGet<{
      status: string;
      data: DeliveryOrder[];
      total: number;
      page: number;
      limit: number;
      count: number;
    }>(`${API_BASE_URL}/delivery-orders/my/${userId}?${params}`);
    
    console.log('✅ User delivery orders API response:', response);
    
    if (response.status === 'success') {
      return {
        orders: response.data,
        total: response.total,
        page: response.page,
        limit: response.limit,
      };
    }
    
    throw new Error('获取用户交付订单失败');
  } catch (error) {
    console.error('❌ Failed to fetch user delivery orders:', error);
    throw error;
  }
}

// 用户确认收货
export async function confirmDeliveryAPI(id: string, userId: string, userRemark?: string): Promise<DeliveryOrder | null> {
  try {
    console.log('📦 User confirming delivery via API:', id, userId);
    
    const response = await apiPut<{
      status: string;
      data: DeliveryOrder;
      message?: string;
    }>(`${API_BASE_URL}/delivery-orders/${id}/confirm`, {
      userId,
      userRemark,
    });
    
    console.log('✅ Delivery confirmation API response:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '确认收货失败');
  } catch (error) {
    console.error('❌ Failed to confirm delivery:', error);
    throw error;
  }
}

// 获取交付统计（管理员）
export async function getDeliveryStatsAPI(): Promise<DeliveryStats | null> {
  try {
    console.log('📊 Fetching delivery stats from API...');
    
    const response = await apiGet<{
      status: string;
      data: DeliveryStats;
    }>(`${API_BASE_URL}/delivery-orders/admin/stats`);
    
    console.log('✅ Delivery stats API response:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error('获取交付统计失败');
  } catch (error) {
    console.error('❌ Failed to fetch delivery stats:', error);
    throw error;
  }
}
