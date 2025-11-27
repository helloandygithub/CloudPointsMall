// 商品管理API客户端
import { apiGet, apiPost, apiPut, apiDelete } from './api';

// 后端数据类型
export interface BackendProduct {
  id: string;
  name: string;
  mainImage: string;
  type: 'physical' | 'virtual';
  pricePoints: number;
  stock: number;
  description: string;
  isShelf: boolean;
  categoryId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BackendCategory {
  id: string;
  name: string;
  sort: number;
  createdAt: string;
}

// 前端数据类型
export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  pointsPrice: number;
  originalPrice?: number;
  mainImage: string;
  images: string[];
  stock: number;
  status: 'active' | 'inactive' | 'out_of_stock';
  type: 'physical' | 'virtual';
  deliveryMethod: 'express' | 'email' | 'auto';
  salesCount: number;
  viewCount: number;
  tags: string[];
  createdAt: string;
  updatedAt?: string;
  // 兼容旧接口的字段
  main_image?: string;
  price_points?: number;
  is_shelf?: boolean;
}

export interface Category {
  id: string;
  name: string;
  sort: number;
  createdAt: string;
}

// 导入全局API配置
import { API_ENDPOINTS } from '@/lib/api';

// 数据转换函数
function transformBackendProduct(backendProduct: BackendProduct): Product {
  return {
    id: backendProduct.id,
    name: backendProduct.name,
    description: backendProduct.description,
    category: backendProduct.categoryId || '未分类',
    pointsPrice: backendProduct.pricePoints,
    originalPrice: backendProduct.pricePoints * 1.2, // 模拟原价
    mainImage: backendProduct.mainImage,
    images: [backendProduct.mainImage], // 暂时只有一张图
    stock: backendProduct.stock,
    status: backendProduct.isShelf ? 'active' : 'inactive',
    type: backendProduct.type,
    deliveryMethod: backendProduct.type === 'virtual' ? 'email' : 'express', // 根据类型设置配送方式
    salesCount: 0, // 后端暂无此字段
    viewCount: 0, // 后端暂无此字段
    tags: [], // 后端暂无此字段
    createdAt: backendProduct.createdAt,
    updatedAt: backendProduct.updatedAt,
    // 兼容字段
    main_image: backendProduct.mainImage,
    price_points: backendProduct.pricePoints * 100, // 转换为分
    is_shelf: backendProduct.isShelf
  };
}

function transformBackendCategory(backendCategory: BackendCategory): Category {
  return {
    id: backendCategory.id,
    name: backendCategory.name,
    sort: backendCategory.sort,
    createdAt: backendCategory.createdAt
  };
}

// 获取商品列表
export async function fetchProductsFromAPI(categoryId?: string): Promise<Product[]> {
  try {
    console.log('🔄 Fetching products from API...');
    const url = categoryId ? `${API_ENDPOINTS.products.list}?categoryId=${categoryId}` : API_ENDPOINTS.products.list;
    
    const response = await apiGet<{
      status: string;
      data: BackendProduct[];
      count: number;
    }>(url);
    
    console.log('✅ API Response:', response);
    
    if (response.status === 'success' && response.data) {
      const transformedProducts = response.data.map(transformBackendProduct);
      console.log('✅ Transformed products:', transformedProducts);
      return transformedProducts;
    }
    
    console.warn('⚠️ API response not successful:', response);
    return [];
  } catch (error) {
    console.error('❌ Failed to fetch products from API:', error);
    return [];
  }
}

// 获取商品详情
export async function getProductAPI(id: string): Promise<BackendProduct | null> {
  try {
    console.log('🔍 Getting product detail:', id);
    
    // 直接构造URL，避免函数调用问题
    const detailUrl = `http://localhost:3001/api/independent-products/detail/${id}`;
    console.log('🌐 Product detail URL:', detailUrl);
    
    const response = await apiGet<{
      status: string;
      data: BackendProduct;
      message?: string;
    }>(detailUrl);
    
    console.log('✅ Product detail fetched:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '获取商品详情失败');
  } catch (error) {
    console.error('❌ Failed to get product detail:', error);
    throw error;
  }
}

// 创建新商品
export async function createProductAPI(productData: {
  name: string;
  mainImage: string;
  type: 'physical' | 'virtual';
  pricePoints: number;
  stock: number;
  description: string;
  isShelf?: boolean;
  categoryId?: string;
}): Promise<BackendProduct> {
  try {
    console.log('🆕 Creating product via API:', productData);
    
    const response = await apiPost<{
      status: string;
      data: BackendProduct;
      message: string;
    }>(API_ENDPOINTS.products.create, productData);

    console.log('✅ Product created successfully:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '创建商品失败');
  } catch (error) {
    console.error('❌ Failed to create product:', error);
    throw error;
  }
}

// 更新商品
export async function updateProductAPI(id: string, productData: {
  name?: string;
  mainImage?: string;
  type?: 'physical' | 'virtual';
  pricePoints?: number;
  stock?: number;
  description?: string;
  isShelf?: boolean;
  categoryId?: string;
}): Promise<BackendProduct> {
  try {
    console.log('📝 Updating product via API:', id, productData);
    
    const response = await apiPut<{
      status: string;
      data: BackendProduct;
      message: string;
    }>(API_ENDPOINTS.products.update(id), productData);

    console.log('✅ Product updated successfully:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '更新商品失败');
  } catch (error) {
    console.error('❌ Failed to update product:', error);
    throw error;
  }
}

// 删除商品
export async function deleteProductAPI(id: string): Promise<void> {
  try {
    console.log('🗑️ Deleting product via API:', id);
    
    const response = await apiDelete<{
      status: string;
      message: string;
    }>(API_ENDPOINTS.products.delete(id));

    console.log('✅ Product deleted successfully:', response);
    
    if (response.status !== 'success') {
      throw new Error(response.message || '删除商品失败');
    }
  } catch (error) {
    console.error('❌ Failed to delete product:', error);
    throw error;
  }
}

// 获取分类列表
export async function fetchCategoriesFromAPI(): Promise<Category[]> {
  try {
    console.log('🔄 Fetching categories from API...');
    
    const response = await apiGet<{
      status: string;
      data: BackendCategory[];
      count: number;
    }>(API_ENDPOINTS.products.categories);
    
    console.log('✅ Categories API Response:', response);
    
    if (response.status === 'success' && response.data) {
      const transformedCategories = response.data.map(transformBackendCategory);
      console.log('✅ Transformed categories:', transformedCategories);
      return transformedCategories;
    }
    
    console.warn('⚠️ Categories API response not successful:', response);
    return [];
  } catch (error) {
    console.error('❌ Failed to fetch categories from API:', error);
    return [];
  }
}

// 创建分类
export async function createCategoryAPI(categoryData: {
  name: string;
  sort?: number;
}): Promise<BackendCategory> {
  try {
    console.log('🆕 Creating category via API:', categoryData);
    
    const response = await apiPost<{
      status: string;
      data: BackendCategory;
      message: string;
    }>(`${API_ENDPOINTS.products.categories}/create`, categoryData);

    console.log('✅ Category created successfully:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '创建分类失败');
  } catch (error) {
    console.error('❌ Failed to create category:', error);
    throw error;
  }
}

// 更新分类
export async function updateCategoryAPI(id: string, categoryData: {
  name?: string;
  sort?: number;
}): Promise<BackendCategory> {
  try {
    console.log('📝 Updating category via API:', id, categoryData);
    
    const response = await apiPut<{
      status: string;
      data: BackendCategory;
      message: string;
    }>(`${API_ENDPOINTS.products.categories}/${id}`, categoryData);

    console.log('✅ Category updated successfully:', response);
    
    if (response.status === 'success') {
      return response.data;
    }
    
    throw new Error(response.message || '更新分类失败');
  } catch (error) {
    console.error('❌ Failed to update category:', error);
    throw error;
  }
}

// 删除分类
export async function deleteCategoryAPI(id: string): Promise<void> {
  try {
    console.log('🗑️ Deleting category via API:', id);
    
    const response = await apiDelete<{
      status: string;
      message: string;
    }>(`${API_ENDPOINTS.products.categories}/${id}`);

    console.log('✅ Category deleted successfully:', response);
    
    if (response.status !== 'success') {
      throw new Error(response.message || '删除分类失败');
    }
  } catch (error) {
    console.error('❌ Failed to delete category:', error);
    throw error;
  }
}

// 获取可用商品（前端商城使用）
export async function getAvailableProducts(): Promise<Product[]> {
  try {
    const allProducts = await fetchProductsFromAPI();
    // 只返回上架且有库存的商品
    return allProducts.filter(product => 
      product.status === 'active' && 
      product.stock > 0
    );
  } catch (error) {
    console.error('❌ Failed to get available products:', error);
    return [];
  }
}
