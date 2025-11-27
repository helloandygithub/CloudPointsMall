import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  fetchProductsFromAPI,
  createProductAPI,
  updateProductAPI,
  deleteProductAPI,
  fetchCategoriesFromAPI,
  type Product,
  type Category
} from "@/lib/productsApi";
import {
  getProductStatusLabel,
  getProductTypeLabel,
  getDeliveryMethodLabel,
  searchProducts
} from "@/lib/products";
import {
  Package,
  Search,
  Download,
  Plus,
  Edit,
  Eye,
  Trash2,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Image as ImageIcon,
  Coins
} from "lucide-react";


export function ProductManagement() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showProductDetail, setShowProductDetail] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    mainImage: '',
    type: 'physical' as 'physical' | 'virtual',
    pricePoints: 0,
    stock: 0,
    description: '',
    isShelf: true,
    categoryId: ''
  });

  // 创建商品
  const handleCreateProduct = async () => {
    if (!newProduct.name || !newProduct.description || newProduct.pricePoints <= 0) {
      toast({
        title: "创建失败",
        description: "请填写完整的商品信息",
        variant: "destructive",
      });
      return;
    }

    try {
      console.log('🆕 管理后台创建商品...');
      
      const productData = {
        name: newProduct.name,
        mainImage: newProduct.mainImage || '/uploads/products/default.jpg',
        type: newProduct.type,
        pricePoints: newProduct.pricePoints,
        stock: newProduct.stock,
        description: newProduct.description,
        isShelf: newProduct.isShelf,
        categoryId: newProduct.categoryId || undefined
      };
      
      await createProductAPI(productData);
      console.log('✅ 管理后台创建商品成功');
      
      toast({
        title: "创建成功",
        description: `商品"${newProduct.name}"已创建`,
      });
      
      // 重新加载商品列表
      await loadProducts();
      
      // 关闭弹窗并重置表单
      setShowProductForm(false);
      setNewProduct({
        name: '',
        mainImage: '',
        type: 'physical',
        pricePoints: 0,
        stock: 0,
        description: '',
        isShelf: true,
        categoryId: ''
      });
    } catch (error: any) {
      console.error("❌ 管理后台创建商品失败:", error);
      toast({
        title: "创建失败",
        description: error.message || "创建商品时发生错误",
        variant: "destructive",
      });
    }
  };

  // 加载商品数据
  const loadProducts = async () => {
    try {
      setLoading(true);
      console.log('🔄 管理后台加载商品数据...');
      const apiProducts = await fetchProductsFromAPI();
      console.log('✅ 管理后台获取到商品:', apiProducts.length);
      setProducts(apiProducts);
      
      toast({
        title: "加载成功",
        description: `已加载 ${apiProducts.length} 个商品`,
      });
    } catch (error) {
      console.error("❌ 管理后台加载商品失败:", error);
      toast({
        title: "加载失败",
        description: "无法加载商品数据，请检查网络连接",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 商品操作
  const handleProductAction = async (productId: string, action: 'activate' | 'deactivate' | 'delete') => {
    try {
      if (action === 'delete') {
        await deleteProductAPI(productId);
      } else {
        await updateProductAPI(productId, {
          isShelf: action === 'activate'
        });
      }

      // 重新加载商品列表
      await loadProducts();

      const actionText = {
        activate: '上架',
        deactivate: '下架',
        delete: '删除'
      };

      toast({
        title: "操作成功",
        description: `商品${actionText[action]}操作已完成`,
      });
    } catch (error: any) {
      console.error("❌ 商品操作失败:", error);
      toast({
        title: "操作失败",
        description: error.message || "商品操作失败，请稍后重试",
        variant: "destructive",
      });
    }
  };

  // 筛选商品
  const filteredProducts = products.filter(product => {
    const matchesSearch = !searchTerm || 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = !categoryFilter || product.category === categoryFilter;
    const matchesStatus = !statusFilter || product.status === statusFilter;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // 获取状态标签
  const getStatusBadge = (status: string, stock: number) => {
    if (stock === 0) {
      return <Badge variant="destructive">缺货</Badge>;
    }
    
    const statusConfig = {
      active: { variant: 'default' as const, label: getProductStatusLabel('active') },
      inactive: { variant: 'secondary' as const, label: getProductStatusLabel('inactive') },
      out_of_stock: { variant: 'destructive' as const, label: getProductStatusLabel('out_of_stock') }
    };
    const config = statusConfig[status as keyof typeof statusConfig];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  // 获取库存警告
  const getStockWarning = (stock: number) => {
    if (stock === 0) return { level: 'danger', text: '缺货' };
    if (stock <= 10) return { level: 'warning', text: '库存不足' };
    return { level: 'normal', text: '库存充足' };
  };

  // 渲染商品详情
  const renderProductDetail = () => {
    if (!selectedProduct) return null;

    const stockWarning = getStockWarning(selectedProduct.stock);

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">商品详情</h3>
              <Button variant="ghost" onClick={() => setShowProductDetail(false)}>
                <XCircle className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 商品图片 */}
              <div>
                <img 
                  src={selectedProduct.images[0] || selectedProduct.mainImage || '/uploads/products/default.jpg'} 
                  alt={selectedProduct.name}
                  className="w-full h-80 object-cover rounded-lg bg-gray-100"
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop&crop=center';
                  }}
                />
                <div className="flex gap-2 mt-3">
                  {selectedProduct.images.map((img, index) => (
                    <img 
                      key={index}
                      src={img || 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop&crop=center'} 
                      alt={`${selectedProduct.name} ${index + 1}`}
                      className="w-16 h-16 object-cover rounded border bg-gray-100"
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop&crop=center';
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* 商品信息 */}
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="text-xl font-medium">{selectedProduct.name}</h4>
                    {getStatusBadge(selectedProduct.status, selectedProduct.stock)}
                  </div>
                  <p className="text-slate-600">{selectedProduct.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-slate-600">商品分类</label>
                    <p className="text-sm">{selectedProduct.category}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600">商品类型</label>
                    <p className="text-sm">{selectedProduct.type === 'physical' ? '实物商品' : '虚拟商品'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600">积分价格</label>
                    <p className="text-lg font-bold text-amber-600">{selectedProduct.pointsPrice} 积分</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600">原价</label>
                    <p className="text-sm">¥{selectedProduct.originalPrice}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-slate-600">库存数量</label>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{selectedProduct.stock}</p>
                      {stockWarning.level === 'danger' && <AlertTriangle className="h-4 w-4 text-red-500" />}
                      {stockWarning.level === 'warning' && <AlertTriangle className="h-4 w-4 text-yellow-500" />}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600">销售数量</label>
                    <p className="text-sm">{selectedProduct.salesCount}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600">浏览次数</label>
                    <p className="text-sm">{selectedProduct.viewCount}</p>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-600">商品标签</label>
                  <div className="flex gap-2 mt-1">
                    {selectedProduct.tags.map((tag, index) => (
                      <Badge key={index} variant="outline">{tag}</Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-600">配送方式</label>
                  <p className="text-sm">
                    {selectedProduct.deliveryMethod === 'express' ? '快递配送' :
                     selectedProduct.deliveryMethod === 'email' ? '邮件发送' : '自动发货'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-slate-600">创建时间</label>
                    <p className="text-sm">{new Date(selectedProduct.createdAt).toLocaleString()}</p>
                  </div>
                  {selectedProduct.updatedAt && (
                    <div>
                      <label className="text-sm font-medium text-slate-600">更新时间</label>
                      <p className="text-sm">{new Date(selectedProduct.updatedAt).toLocaleString()}</p>
                    </div>
                  )}
                </div>

                {/* 操作按钮 */}
                <div className="flex gap-2 pt-4 border-t">
                  <Button 
                    onClick={() => {
                      setEditingProduct(selectedProduct);
                      setShowProductForm(true);
                      setShowProductDetail(false);
                    }}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    编辑商品
                  </Button>
                  
                  {selectedProduct.status === 'active' ? (
                    <Button 
                      variant="outline"
                      onClick={() => handleProductAction(selectedProduct.id, 'deactivate')}
                    >
                      下架商品
                    </Button>
                  ) : (
                    <Button 
                      variant="outline"
                      onClick={() => handleProductAction(selectedProduct.id, 'activate')}
                    >
                      上架商品
                    </Button>
                  )}
                  
                  <Button 
                    variant="outline"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => handleProductAction(selectedProduct.id, 'delete')}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    删除商品
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  useEffect(() => {
    loadProducts();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载商品数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 商品统计 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">商品总数</p>
                <p className="text-3xl font-bold text-blue-700">{products.length}</p>
                <p className="text-xs text-slate-500 mt-1">积分商城商品</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Package className="h-8 w-8 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">上架中</p>
                <p className="text-3xl font-bold text-green-700">
                  {products.filter(p => p.status === 'active').length}
                </p>
                <p className="text-xs text-slate-500 mt-1">正在销售</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 font-medium">库存预警</p>
                <p className="text-3xl font-bold text-red-700">
                  {products.filter(p => p.stock <= 10).length}
                </p>
                <p className="text-xs text-slate-500 mt-1">需要补货</p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <AlertTriangle className="h-8 w-8 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-amber-600 font-medium">总销量</p>
                <p className="text-3xl font-bold text-amber-700">
                  {products.reduce((sum, p) => sum + p.salesCount, 0)}
                </p>
                <p className="text-xs text-slate-500 mt-1">累计销售</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-full">
                <Coins className="h-8 w-8 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 操作栏 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                className="gap-2"
                onClick={() => {
                  setEditingProduct(null);
                  setShowProductForm(true);
                }}
              >
                <Plus className="h-4 w-4" />
                添加商品
              </Button>
              <Button variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                导出数据
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="搜索商品..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <select 
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">全部分类</option>
                <option value="数码产品">数码产品</option>
                <option value="虚拟商品">虚拟商品</option>
                <option value="生活用品">生活用品</option>
                <option value="服装配饰">服装配饰</option>
              </select>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">全部状态</option>
                <option value="active">上架中</option>
                <option value="inactive">已下架</option>
                <option value="out_of_stock">缺货</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 商品列表 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            积分商城商品
          </CardTitle>
          <CardDescription>管理积分商城的所有商品</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-500 mb-2">暂无商品</p>
              <p className="text-sm text-slate-400">点击"添加商品"开始添加商品</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => {
                const stockWarning = getStockWarning(product.stock);
                
                return (
                  <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative">
                      <img 
                        src={product.images[0] || product.mainImage || '/uploads/products/default.jpg'} 
                        alt={product.name}
                        className="w-full h-48 object-cover bg-gray-100"
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop&crop=center';
                        }}
                      />
                      <div className="absolute top-2 right-2">
                        {getStatusBadge(product.status, product.stock)}
                      </div>
                      {stockWarning.level !== 'normal' && (
                        <div className="absolute top-2 left-2">
                          <Badge variant={stockWarning.level === 'danger' ? 'destructive' : 'secondary'}>
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            {stockWarning.text}
                          </Badge>
                        </div>
                      )}
                    </div>
                    
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <h3 className="font-medium text-slate-900 truncate">{product.name}</h3>
                        <p className="text-sm text-slate-600 line-clamp-2">{product.description}</p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <Coins className="h-4 w-4 text-amber-500" />
                            <span className="font-bold text-amber-600">{product.pointsPrice}</span>
                          </div>
                          <Badge variant="outline">{product.category}</Badge>
                        </div>
                        
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>库存: {product.stock}</span>
                          <span>销量: {product.salesCount}</span>
                        </div>
                        
                        <div className="flex gap-1 pt-2">
                          <Button 
                            size="sm" 
                            variant="ghost"
                            className="flex-1"
                            onClick={() => {
                              setSelectedProduct(product);
                              setShowProductDetail(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => {
                              setEditingProduct(product);
                              setShowProductForm(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          {product.status === 'active' ? (
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-orange-600"
                              onClick={() => handleProductAction(product.id, 'deactivate')}
                            >
                              下架
                            </Button>
                          ) : (
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-green-600"
                              onClick={() => handleProductAction(product.id, 'activate')}
                            >
                              上架
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 商品详情弹窗 */}
      {showProductDetail && renderProductDetail()}

      {/* 创建/编辑商品弹窗 */}
      {showProductForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">
                {editingProduct ? '编辑商品' : '创建商品'}
              </h3>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setNewProduct({
                      name: '智能手机',
                      mainImage: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop&crop=center',
                      type: 'physical',
                      pricePoints: 5000,
                      stock: 100,
                      description: '高性能智能手机，支持5G网络',
                      isShelf: true,
                      categoryId: ''
                    });
                  }}
                >
                  填充测试数据
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowProductForm(false)}
                >
                  ×
                </Button>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">商品名称</label>
                  <input 
                    type="text" 
                    value={newProduct.name}
                    onChange={(e) => setNewProduct(prev => ({...prev, name: e.target.value}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="请输入商品名称"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">商品类型</label>
                  <select 
                    value={newProduct.type}
                    onChange={(e) => setNewProduct(prev => ({...prev, type: e.target.value as 'physical' | 'virtual'}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                  >
                    <option value="physical">实体商品</option>
                    <option value="virtual">虚拟商品</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">商品描述</label>
                <textarea 
                  value={newProduct.description}
                  onChange={(e) => setNewProduct(prev => ({...prev, description: e.target.value}))}
                  className="w-full mt-1 px-3 py-2 border rounded-lg h-20"
                  placeholder="请输入商品描述"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">积分价格</label>
                  <input 
                    type="number" 
                    value={newProduct.pricePoints || ''}
                    onChange={(e) => setNewProduct(prev => ({...prev, pricePoints: parseInt(e.target.value) || 0}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="所需积分"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">库存数量</label>
                  <input 
                    type="number" 
                    value={newProduct.stock || ''}
                    onChange={(e) => setNewProduct(prev => ({...prev, stock: parseInt(e.target.value) || 0}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="库存数量"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">商品图片URL</label>
                <input 
                  type="text" 
                  value={newProduct.mainImage}
                  onChange={(e) => setNewProduct(prev => ({...prev, mainImage: e.target.value}))}
                  className="w-full mt-1 px-3 py-2 border rounded-lg"
                  placeholder="商品图片URL（可选）"
                />
                <div className="mt-2">
                  <p className="text-xs text-gray-500 mb-2">快速选择图片:</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { name: '手机', url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop&crop=center' },
                      { name: '耳机', url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop&crop=center' },
                      { name: '手表', url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop&crop=center' },
                      { name: '电脑', url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=400&fit=crop&crop=center' },
                      { name: '相机', url: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=400&fit=crop&crop=center' }
                    ].map((img) => (
                      <Button
                        key={img.name}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setNewProduct(prev => ({...prev, mainImage: img.url}))}
                        className="text-xs"
                      >
                        {img.name}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  id="isShelf"
                  checked={newProduct.isShelf}
                  onChange={(e) => setNewProduct(prev => ({...prev, isShelf: e.target.checked}))}
                  className="rounded"
                />
                <label htmlFor="isShelf" className="text-sm font-medium">立即上架</label>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <Button onClick={handleCreateProduct} className="flex-1">
                {editingProduct ? '更新商品' : '创建商品'}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowProductForm(false)}
                className="flex-1"
              >
                取消
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
