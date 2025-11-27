import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Truck,
  Search,
  Download,
  Eye,
  CheckCircle,
  Mail,
  Package,
  Clock,
  AlertTriangle,
  RefreshCw
} from "lucide-react";
import { 
  getDeliveryOrdersAPI, 
  updateDeliveryStatusAPI, 
  getDeliveryStatsAPI,
  type DeliveryOrder,
  type DeliveryStats
} from '@/lib/deliveryOrdersApi';

// 使用从API导入的DeliveryOrder类型

export function DeliveryManagement() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<DeliveryOrder | null>(null);
  const [showOrderDetail, setShowOrderDetail] = useState(false);
  const [stats, setStats] = useState<DeliveryStats | null>(null);

  // 加载交付订单数据
  const loadDeliveryOrders = async () => {
    try {
      const mockOrders: DeliveryOrder[] = [
        {
          id: '1',
          orderSn: 'EX202511250001',
          userId: 'user1',
          userInfo: {
            nickname: '张三',
            mobile: '138****1234',
            email: 'zhang***@example.com',
            address: '北京市朝阳区xxx街道xxx号'
          },
          productInfo: {
            name: 'iPhone 15 Pro 256GB',
            type: 'physical',
            image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=200&h=200&fit=crop'
          },
          deliveryMethod: 'express',
          status: 'pending',
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          orderSn: 'EX202511240002',
          userId: 'user2',
          userInfo: {
            nickname: '李四',
            mobile: '139****5678',
            email: 'li***@example.com'
          },
          productInfo: {
            name: '腾讯视频VIP年卡',
            type: 'virtual',
            image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=200&h=200&fit=crop'
          },
          deliveryMethod: 'email',
          status: 'processing',
          deliveryContent: 'VIP激活码：TXVIP2024****',
          createdAt: new Date(Date.now() - 3600000).toISOString()
        },
        {
          id: '3',
          orderSn: 'EX202511230003',
          userId: 'user3',
          userInfo: {
            nickname: '王五',
            mobile: '150****9012',
            email: 'wang***@example.com',
            address: '上海市浦东新区xxx路xxx号'
          },
          productInfo: {
            name: '小米13 Ultra',
            type: 'physical',
            image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=200&h=200&fit=crop'
          },
          deliveryMethod: 'express',
          status: 'delivered',
          trackingNumber: 'SF1234567890',
          deliveryCompany: '顺丰快递',
          deliveredAt: new Date(Date.now() - 86400000).toISOString(),
          createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
        }
      ];
      setOrders(mockOrders);
    } catch (error) {
      console.error("Failed to load delivery orders:", error);
      toast({
        title: "加载失败",
        description: "无法加载交付订单，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 交付操作
  const handleDeliveryAction = async (orderId: string, action: 'process' | 'deliver' | 'complete' | 'fail') => {
    try {
      setOrders(prev => prev.map(order => {
        if (order.id === orderId) {
          const updates: Partial<DeliveryOrder> = {};
          
          switch (action) {
            case 'process':
              updates.status = 'processing';
              break;
            case 'deliver':
              updates.status = 'delivered';
              updates.deliveredAt = new Date().toISOString();
              if (order.deliveryMethod === 'express') {
                updates.trackingNumber = 'SF' + Date.now();
                updates.deliveryCompany = '顺丰快递';
              }
              break;
            case 'complete':
              updates.status = 'completed';
              updates.completedAt = new Date().toISOString();
              break;
            case 'fail':
              updates.status = 'failed';
              break;
          }
          
          return { ...order, ...updates };
        }
        return order;
      }));

      const actionText = {
        process: '开始处理',
        deliver: '标记已发货',
        complete: '完成交付',
        fail: '标记失败'
      };

      toast({
        title: "操作成功",
        description: `订单${actionText[action]}操作已完成`,
      });
    } catch (error) {
      console.error("Failed to perform delivery action:", error);
      toast({
        title: "操作失败",
        description: "交付操作失败，请稍后重试",
        variant: "destructive",
      });
    }
  };

  // 筛选订单
  const filteredOrders = orders.filter(order => {
    const matchesSearch = !searchTerm || 
      order.orderSn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.userInfo.nickname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.productInfo.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // 获取状态标签
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: 'secondary' as const, label: '待处理', icon: Clock },
      processing: { variant: 'default' as const, label: '处理中', icon: Package },
      delivered: { variant: 'outline' as const, label: '已发货', icon: Truck },
      completed: { variant: 'default' as const, label: '已完成', icon: CheckCircle },
      failed: { variant: 'destructive' as const, label: '失败', icon: AlertTriangle }
    };
    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  // 获取交付方式图标
  const getDeliveryIcon = (method: string) => {
    switch (method) {
      case 'express': return <Truck className="h-4 w-4 text-blue-500" />;
      case 'email': return <Mail className="h-4 w-4 text-green-500" />;
      default: return <Package className="h-4 w-4 text-purple-500" />;
    }
  };

  // 渲染订单详情
  const renderOrderDetail = () => {
    if (!selectedOrder) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">交付详情</h3>
              <Button variant="ghost" onClick={() => setShowOrderDetail(false)}>×</Button>
            </div>

            <div className="space-y-6">
              {/* 基本信息 */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3">订单信息</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">订单号:</span>
                      <span className="font-medium">{selectedOrder.orderSn}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">状态:</span>
                      <span>{getStatusBadge(selectedOrder.status)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">交付方式:</span>
                      <div className="flex items-center gap-1">
                        {getDeliveryIcon(selectedOrder.deliveryMethod)}
                        <span>
                          {selectedOrder.deliveryMethod === 'express' ? '快递配送' :
                           selectedOrder.deliveryMethod === 'email' ? '邮件发送' : '自动发货'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">用户信息</h4>
                  <div className="text-sm space-y-1">
                    <p><span className="text-slate-600">姓名:</span> {selectedOrder.userInfo.nickname}</p>
                    <p><span className="text-slate-600">手机:</span> {selectedOrder.userInfo.mobile}</p>
                    <p><span className="text-slate-600">邮箱:</span> {selectedOrder.userInfo.email}</p>
                    {selectedOrder.userInfo.address && (
                      <p><span className="text-slate-600">地址:</span> {selectedOrder.userInfo.address}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* 商品信息 */}
              <div>
                <h4 className="font-medium mb-3">商品信息</h4>
                <div className="flex items-center gap-4 p-4 border rounded-lg">
                  <img 
                    src={selectedOrder.productInfo.image} 
                    alt={selectedOrder.productInfo.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div>
                    <h5 className="font-medium">{selectedOrder.productInfo.name}</h5>
                    <p className="text-sm text-slate-600">
                      {selectedOrder.productInfo.type === 'physical' ? '实物商品' : '虚拟商品'}
                    </p>
                  </div>
                </div>
              </div>

              {/* 交付信息 */}
              {(selectedOrder.trackingNumber || selectedOrder.deliveryContent) && (
                <div>
                  <h4 className="font-medium mb-3">交付信息</h4>
                  <div className="p-4 border rounded-lg space-y-2 text-sm">
                    {selectedOrder.trackingNumber && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-600">快递公司:</span>
                          <span>{selectedOrder.deliveryCompany}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-600">运单号:</span>
                          <span className="font-medium">{selectedOrder.trackingNumber}</span>
                        </div>
                      </>
                    )}
                    {selectedOrder.deliveryContent && (
                      <div>
                        <span className="text-slate-600">交付内容:</span>
                        <p className="mt-1 p-2 bg-slate-50 rounded text-xs font-mono">
                          {selectedOrder.deliveryContent}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 操作按钮 */}
              <div className="flex gap-2 pt-4 border-t">
                {selectedOrder.status === 'pending' && (
                  <Button onClick={() => handleDeliveryAction(selectedOrder.id, 'process')}>
                    开始处理
                  </Button>
                )}
                {selectedOrder.status === 'processing' && (
                  <Button onClick={() => handleDeliveryAction(selectedOrder.id, 'deliver')}>
                    标记已发货
                  </Button>
                )}
                {selectedOrder.status === 'delivered' && (
                  <Button onClick={() => handleDeliveryAction(selectedOrder.id, 'complete')}>
                    完成交付
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  useEffect(() => {
    loadDeliveryOrders();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载交付订单中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 交付统计 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">总交付数</p>
                <p className="text-3xl font-bold text-blue-700">{orders.length}</p>
                <p className="text-xs text-slate-500 mt-1">累计交付订单</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Package className="h-8 w-8 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium">待处理</p>
                <p className="text-3xl font-bold text-orange-700">
                  {orders.filter(o => o.status === 'pending').length}
                </p>
                <p className="text-xs text-slate-500 mt-1">等待处理</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <Clock className="h-8 w-8 text-orange-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">配送中</p>
                <p className="text-3xl font-bold text-purple-700">
                  {orders.filter(o => o.status === 'delivered').length}
                </p>
                <p className="text-xs text-slate-500 mt-1">已发货</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Truck className="h-8 w-8 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">已完成</p>
                <p className="text-3xl font-bold text-green-700">
                  {orders.filter(o => o.status === 'completed').length}
                </p>
                <p className="text-xs text-slate-500 mt-1">交付完成</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="h-8 w-8 text-green-500" />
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
                  placeholder="搜索订单..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">全部状态</option>
                <option value="pending">待处理</option>
                <option value="processing">处理中</option>
                <option value="delivered">已发货</option>
                <option value="completed">已完成</option>
                <option value="failed">失败</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 交付订单列表 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            交付管理
          </CardTitle>
          <CardDescription>管理商品交付和物流配送</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-500 mb-2">暂无交付订单</p>
              <p className="text-sm text-slate-400">没有找到符合条件的订单</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left p-3 font-medium text-slate-600">订单号</th>
                    <th className="text-left p-3 font-medium text-slate-600">用户</th>
                    <th className="text-left p-3 font-medium text-slate-600">商品</th>
                    <th className="text-left p-3 font-medium text-slate-600">交付方式</th>
                    <th className="text-left p-3 font-medium text-slate-600">状态</th>
                    <th className="text-left p-3 font-medium text-slate-600">创建时间</th>
                    <th className="text-left p-3 font-medium text-slate-600">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="p-3">
                        <div className="font-medium text-blue-600">{order.orderSn}</div>
                      </td>
                      <td className="p-3">
                        <div>
                          <p className="text-sm font-medium">{order.userInfo.nickname}</p>
                          <p className="text-xs text-slate-500">{order.userInfo.mobile}</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <img 
                            src={order.productInfo.image} 
                            alt={order.productInfo.name}
                            className="w-10 h-10 rounded object-cover"
                          />
                          <div>
                            <p className="text-sm font-medium truncate max-w-32">{order.productInfo.name}</p>
                            <p className="text-xs text-slate-500">
                              {order.productInfo.type === 'physical' ? '实物' : '虚拟'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          {getDeliveryIcon(order.deliveryMethod)}
                          <span className="text-sm">
                            {order.deliveryMethod === 'express' ? '快递' :
                             order.deliveryMethod === 'email' ? '邮件' : '自动'}
                          </span>
                        </div>
                      </td>
                      <td className="p-3">
                        {getStatusBadge(order.status)}
                      </td>
                      <td className="p-3">
                        <div className="text-sm">
                          <p>{new Date(order.createdAt).toLocaleDateString()}</p>
                          <p className="text-xs text-slate-500">
                            {new Date(order.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1">
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowOrderDetail(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          
                          {order.status === 'pending' && (
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-blue-600"
                              onClick={() => handleDeliveryAction(order.id, 'process')}
                            >
                              处理
                            </Button>
                          )}
                          
                          {order.status === 'processing' && (
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-green-600"
                              onClick={() => handleDeliveryAction(order.id, 'deliver')}
                            >
                              发货
                            </Button>
                          )}
                          
                          {order.status === 'delivered' && (
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-purple-600"
                              onClick={() => handleDeliveryAction(order.id, 'complete')}
                            >
                              完成
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 订单详情弹窗 */}
      {showOrderDetail && renderOrderDetail()}
    </div>
  );
}
