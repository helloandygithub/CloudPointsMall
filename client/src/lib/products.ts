// 商品数据管理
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

// 商品分类
export interface Category {
  id: string;
  name: string;
  sort: number;
  createdAt: string;
}

// 模拟的商品数据
let products: Product[] = [
  {
    id: '1',
    name: 'iPhone 15 Pro Max',
    description: '苹果最新旗舰手机，搭载A17 Pro芯片，钛金属机身，专业摄影系统',
    category: '数码电子',
    pointsPrice: 12000,
    originalPrice: 9999,
    mainImage: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400',
    images: [
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400'
    ],
    stock: 50,
    status: 'active',
    type: 'physical',
    deliveryMethod: 'express',
    salesCount: 234,
    viewCount: 1567,
    tags: ['热门', '新品', '苹果'],
    createdAt: new Date().toISOString(),
    // 兼容字段
    main_image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400',
    price_points: 1200000, // 以分为单位
    is_shelf: true
  },
  {
    id: '2',
    name: 'MacBook Pro 14英寸',
    description: 'M3 Pro芯片，14英寸Liquid Retina XDR显示屏，专业级性能',
    category: '数码电子',
    pointsPrice: 18000,
    originalPrice: 14999,
    mainImage: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400',
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400',
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400'
    ],
    stock: 30,
    status: 'active',
    type: 'physical',
    deliveryMethod: 'express',
    salesCount: 156,
    viewCount: 2341,
    tags: ['热门', '苹果', '笔记本'],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    main_image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400',
    price_points: 1800000,
    is_shelf: true
  },
  {
    id: '3',
    name: '小米13 Ultra',
    description: '徕卡专业影像，骁龙8 Gen2处理器，2K曲面屏',
    category: '数码电子',
    pointsPrice: 6000,
    originalPrice: 5999,
    mainImage: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400',
    images: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400'
    ],
    stock: 80,
    status: 'active',
    type: 'physical',
    deliveryMethod: 'express',
    salesCount: 445,
    viewCount: 3210,
    tags: ['热门', '小米', '拍照'],
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    main_image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400',
    price_points: 600000,
    is_shelf: true
  },
  {
    id: '4',
    name: '京东购物卡 500元',
    description: '京东商城通用购物卡，可购买平台内所有商品',
    category: '虚拟卡券',
    pointsPrice: 500,
    originalPrice: 500,
    mainImage: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400',
    images: [
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400'
    ],
    stock: 1000,
    status: 'active',
    type: 'virtual',
    deliveryMethod: 'email',
    salesCount: 1234,
    viewCount: 5678,
    tags: ['热门', '购物卡', '虚拟'],
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    main_image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400',
    price_points: 50000,
    is_shelf: true
  },
  {
    id: '5',
    name: '星巴克咖啡券',
    description: '星巴克门店通用咖啡券，可兑换任意饮品',
    category: '虚拟卡券',
    pointsPrice: 50,
    originalPrice: 35,
    mainImage: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400',
    images: [
      'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400'
    ],
    stock: 500,
    status: 'active',
    type: 'virtual',
    deliveryMethod: 'auto',
    salesCount: 789,
    viewCount: 2345,
    tags: ['咖啡', '饮品券'],
    createdAt: new Date(Date.now() - 345600000).toISOString(),
    main_image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400',
    price_points: 5000,
    is_shelf: true
  }
];

// 商品分类数据
let categories: Category[] = [
  { id: '1', name: '数码电子', sort: 1, createdAt: new Date().toISOString() },
  { id: '2', name: '虚拟卡券', sort: 2, createdAt: new Date().toISOString() },
  { id: '3', name: '生活用品', sort: 3, createdAt: new Date().toISOString() },
  { id: '4', name: '美妆护肤', sort: 4, createdAt: new Date().toISOString() },
  { id: '5', name: '服装配饰', sort: 5, createdAt: new Date().toISOString() }
];

// 获取所有商品（用于前端展示，只返回上架的商品）
export function getProducts(): Product[] {
  return products.filter(product => product.status === 'active' && product.stock > 0);
}

// 获取所有商品（用于管理后台）
export function getAllProducts(): Product[] {
  return products;
}

// 获取单个商品
export function getProduct(id: string): Product | undefined {
  return products.find(product => product.id === id);
}

// 添加新商品
export function addProduct(product: Product): void {
  products.push(product);
}

// 更新商品
export function updateProduct(id: string, updates: Partial<Product>): void {
  const index = products.findIndex(product => product.id === id);
  if (index !== -1) {
    products[index] = { 
      ...products[index], 
      ...updates, 
      updatedAt: new Date().toISOString(),
      // 同步兼容字段
      main_image: updates.mainImage || products[index].mainImage,
      price_points: updates.pointsPrice ? updates.pointsPrice * 100 : products[index].price_points,
      is_shelf: updates.status === 'active'
    };
  }
}

// 删除商品
export function deleteProduct(id: string): void {
  products = products.filter(product => product.id !== id);
}

// 获取商品分类
export function getCategories(): Category[] {
  return categories;
}

// 添加分类
export function addCategory(category: Category): void {
  categories.push(category);
}

// 更新分类
export function updateCategory(id: string, updates: Partial<Category>): void {
  const index = categories.findIndex(category => category.id === id);
  if (index !== -1) {
    categories[index] = { ...categories[index], ...updates };
  }
}

// 删除分类
export function deleteCategory(id: string): void {
  categories = categories.filter(category => category.id !== id);
}

// 获取商品状态标签
export function getProductStatusLabel(status: string): string {
  const statusMap = {
    active: '上架中',
    inactive: '已下架',
    out_of_stock: '缺货'
  };
  return statusMap[status as keyof typeof statusMap] || status;
}

// 获取商品类型标签
export function getProductTypeLabel(type: string): string {
  const typeMap = {
    physical: '实物商品',
    virtual: '虚拟商品'
  };
  return typeMap[type as keyof typeof typeMap] || type;
}

// 获取配送方式标签
export function getDeliveryMethodLabel(method: string): string {
  const methodMap = {
    express: '快递配送',
    email: '邮件发送',
    auto: '自动发货'
  };
  return methodMap[method as keyof typeof methodMap] || method;
}

// 搜索商品
export function searchProducts(query: string, category?: string, status?: string): Product[] {
  let filteredProducts = products;

  if (query) {
    filteredProducts = filteredProducts.filter(product =>
      product.name.toLowerCase().includes(query.toLowerCase()) ||
      product.description.toLowerCase().includes(query.toLowerCase()) ||
      product.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
    );
  }

  if (category) {
    filteredProducts = filteredProducts.filter(product => product.category === category);
  }

  if (status) {
    filteredProducts = filteredProducts.filter(product => product.status === status);
  }

  return filteredProducts;
}
