// API配置
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

// API端点配置
export const API_ENDPOINTS = {
  // 健康检查
  health: `${API_BASE_URL}/health`,
  
  // 商品相关 (使用独立API)
  products: {
    categories: `${API_BASE_URL}/independent-products/categories`,
    list: `${API_BASE_URL}/independent-products/list`,
    detail: (id: string) => `${API_BASE_URL}/independent-products/detail/${id}`,
    create: `${API_BASE_URL}/independent-products/create`,
    update: (id: string) => `${API_BASE_URL}/independent-products/${id}`,
    delete: (id: string) => `${API_BASE_URL}/independent-products/${id}`,
    test: `${API_BASE_URL}/independent-products/test`,
  },
  
  // 用户相关 (使用独立API)
  users: {
    list: `${API_BASE_URL}/independent-users/list`,
    count: `${API_BASE_URL}/independent-users/count`,
    test: `${API_BASE_URL}/independent-users/test`,
  },
  
  // 积分相关 (使用独立API)
  points: {
    logs: `${API_BASE_URL}/independent-points/logs`,
    stats: `${API_BASE_URL}/independent-points/stats`,
    test: `${API_BASE_URL}/independent-points/test`,
  },
  
  // 订单相关 (使用独立API)
  orders: {
    list: `${API_BASE_URL}/independent-orders/list`,
    stats: `${API_BASE_URL}/independent-orders/stats`,
    exchange: `${API_BASE_URL}/independent-orders/exchange`,
    my: `${API_BASE_URL}/independent-orders/my`,
    detail: `${API_BASE_URL}/independent-orders/detail`,
    test: `${API_BASE_URL}/independent-orders/test`,
  },
  
  // 数据库测试
  database: {
    connection: `${API_BASE_URL}/db-test/connection`,
    categories: `${API_BASE_URL}/db-test/categories`,
  },
  
  // 认证相关 (独立API)
  auth: {
    register: `${API_BASE_URL}/independent-auth/register`,
    login: `${API_BASE_URL}/independent-auth/login`,
    users: `${API_BASE_URL}/independent-auth/users`,
    test: `${API_BASE_URL}/independent-auth/test`,
  },

  // 积分活动相关 (独立API)
  activities: {
    list: `${API_BASE_URL}/independent-activities/list`,
    create: `${API_BASE_URL}/independent-activities/create`,
    detail: (id: string) => `${API_BASE_URL}/independent-activities/${id}`,
    update: (id: string) => `${API_BASE_URL}/independent-activities/${id}`,
    delete: (id: string) => `${API_BASE_URL}/independent-activities/${id}`,
    dailySignin: `${API_BASE_URL}/independent-activities/daily-signin`,
    shareReward: `${API_BASE_URL}/independent-activities/share-reward`,
    awardPoints: `${API_BASE_URL}/independent-activities/award-points`,
    test: `${API_BASE_URL}/independent-activities/test`,
  },

  // 补贴活动相关 (独立API)
  subsidyActivities: {
    list: `${API_BASE_URL}/subsidy-activities/list`,
    create: `${API_BASE_URL}/subsidy-activities/create`,
    detail: (id: string) => `${API_BASE_URL}/subsidy-activities/${id}`,
    update: (id: string) => `${API_BASE_URL}/subsidy-activities/${id}`,
    delete: (id: string) => `${API_BASE_URL}/subsidy-activities/${id}`,
    test: `${API_BASE_URL}/subsidy-activities/test`,
  },

  // 补贴申请订单相关 (独立API)
  subsidyOrders: {
    list: `${API_BASE_URL}/subsidy-orders/list`,
    create: `${API_BASE_URL}/subsidy-orders/create`,
    detail: (id: string) => `${API_BASE_URL}/subsidy-orders/${id}`,
    update: (id: string) => `${API_BASE_URL}/subsidy-orders/${id}`,
    delete: (id: string) => `${API_BASE_URL}/subsidy-orders/${id}`,
    approve: (id: string) => `${API_BASE_URL}/subsidy-orders/${id}/approve`,
    reject: (id: string) => `${API_BASE_URL}/subsidy-orders/${id}/reject`,
    pay: (id: string) => `${API_BASE_URL}/subsidy-orders/${id}/pay`,
    stats: `${API_BASE_URL}/subsidy-orders/stats`,
  },

  // 国补上云管理相关 (独立API)
  cloudSubsidy: {
    list: `${API_BASE_URL}/cloud-subsidy/list`,
    create: `${API_BASE_URL}/cloud-subsidy/create`,
    detail: (id: string) => `${API_BASE_URL}/cloud-subsidy/${id}`,
    update: (id: string) => `${API_BASE_URL}/cloud-subsidy/${id}`,
    delete: (id: string) => `${API_BASE_URL}/cloud-subsidy/${id}`,
    toggleStatus: (id: string) => `${API_BASE_URL}/cloud-subsidy/${id}/toggle-status`,
    stats: `${API_BASE_URL}/cloud-subsidy/stats`,
  },

  // 晒单领积分管理相关 (独立API)
  billSharing: {
    list: `${API_BASE_URL}/bill-sharing/list`,
    create: `${API_BASE_URL}/bill-sharing/create`,
    detail: (id: string) => `${API_BASE_URL}/bill-sharing/${id}`,
    update: (id: string) => `${API_BASE_URL}/bill-sharing/${id}`,
    delete: (id: string) => `${API_BASE_URL}/bill-sharing/${id}`,
    toggleStatus: (id: string) => `${API_BASE_URL}/bill-sharing/${id}/toggle-status`,
    stats: `${API_BASE_URL}/bill-sharing/stats`,
  },

  // 管理员相关 (独立API)
  admin: {
    orders: {
      pending: `${API_BASE_URL}/admin-orders/pending`,
      all: `${API_BASE_URL}/admin-orders/all`,
      audit: `${API_BASE_URL}/admin-orders/audit`,
      ship: `${API_BASE_URL}/admin-orders/ship`,
      complete: `${API_BASE_URL}/admin-orders/complete`,
      stats: `${API_BASE_URL}/admin-orders/stats`,
    },
    activities: {
      pending: `${API_BASE_URL}/admin-activities/pending`,
      all: `${API_BASE_URL}/admin-activities/all`,
      audit: `${API_BASE_URL}/admin-activities/audit`,
      stats: `${API_BASE_URL}/admin-activities/stats`,
    }
  },

  // 测试接口
  test: {
    status: `${API_BASE_URL}/test/api-status`,
    mockData: `${API_BASE_URL}/test/mock-data`,
  }
};

// API请求工具函数
export async function apiGet<T>(endpoint: string): Promise<T> {
  try {
    console.log(`🌐 Making API request to: ${endpoint}`);
    
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    console.log(`📡 API response status: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ API request failed: ${response.status} ${response.statusText}`, errorText);
      throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log(`✅ API response data:`, data);
    return data;
  } catch (error) {
    console.error(`💥 API request error for ${endpoint}:`, error);
    throw error;
  }
}

export async function apiPost<T>(endpoint: string, data: any): Promise<T> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: data ? JSON.stringify(data) : undefined,
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export async function apiPut<T>(endpoint: string, data: any): Promise<T> {
  const response = await fetch(endpoint, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: data ? JSON.stringify(data) : undefined,
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export async function apiDelete<T>(endpoint: string): Promise<T> {
  const response = await fetch(endpoint, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// 导出API基础URL供其他地方使用
export { API_BASE_URL };
