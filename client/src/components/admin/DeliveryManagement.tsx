import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Truck,
  Search,
  RefreshCw,
  Eye,
  CheckCircle,
  Mail,
  Package,
  Clock,
  AlertTriangle,
  XCircle
} from "lucide-react";
import { 
  getDeliveryOrdersAPI, 
  updateDeliveryStatusAPI, 
  getDeliveryStatsAPI,
  type DeliveryOrder,
  type DeliveryStats
} from '@/lib/deliveryOrdersApi';

export function DeliveryManagement() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<DeliveryOrder | null>(null);
  const [showOrderDetail, setShowOrderDetail] = useState(false);
  const [showShippingDialog, setShowShippingDialog] = useState(false);
  const [stats, setStats] = useState<DeliveryStats | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [shippingInfo, setShippingInfo] = useState({
    company: '',
    trackingNumber: '',
    adminRemark: ''
  });

  // 加载交付订单数据
  const loadDeliveryOrders = async () => {
    try {
      console.log('🔄 Loading delivery orders...');
      const result = await getDeliveryOrdersAPI(1, 50, statusFilter || undefined);
      setOrders(result.orders);
      console.log('✅ Loaded delivery orders:', result.orders.length);
    } catch (error: any) {
      console.error('❌ Failed to load delivery orders:', error);
      toast({
        title: "加载失败",
        description: error.message || "无法加载交付订单数据",
        variant: "destructive",
      });
    }
  };

  // 加载统计数据
  const loadStats = async () => {
    try {
      console.log('📊 Loading delivery stats...');
      const statsData = await getDeliveryStatsAPI();
      setStats(statsData);
      console.log('✅ Loaded delivery stats:', statsData);
    } catch (error: any) {
      console.error('❌ Failed to load delivery stats:', error);
      // 统计数据加载失败不显示错误提示，只在控制台记录
    }
  };

  // 初始化数据
  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      await Promise.all([loadDeliveryOrders(), loadStats()]);
      setLoading(false);
    };
    initData();
  }, [statusFilter]);

  // 手动刷新
  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadDeliveryOrders(), loadStats()]);
    setRefreshing(false);
    toast({
      title: "刷新成功",
      description: "交付订单数据已更新",
    });
  };

  // 打开发货对话框
  const openShippingDialog = (order: DeliveryOrder) => {
    setSelectedOrder(order);
    setShippingInfo({
      company: '',
      trackingNumber: '',
      adminRemark: ''
    });
    setShowShippingDialog(true);
  };

  // 处理发货操作
  const handleShipping = async () => {
    if (!selectedOrder) return;
    
    if (!shippingInfo.company || !shippingInfo.trackingNumber) {
      toast({
        title: "输入错误",
        description: "请填写快递公司和快递单号",
        variant: "destructive",
      });
      return;
    }

    try {
      setActionLoading(selectedOrder.id);
      
      await updateDeliveryStatusAPI(selectedOrder.id, {
        status: 'shipped',
        logisticsInfo: {
          company: shippingInfo.company,
          trackingNumber: shippingInfo.trackingNumber,
        },
        adminRemark: shippingInfo.adminRemark || undefined,
      });

      toast({
        title: "发货成功",
        description: `订单已标记为已发货，快递单号：${shippingInfo.trackingNumber}`,
      });

      // 关闭对话框并刷新数据
      setShowShippingDialog(false);
      setSelectedOrder(null);
      await loadDeliveryOrders();
    } catch (error: any) {
      console.error('❌ Failed to ship order:', error);
      toast({
        title: "发货失败",
        description: error.message || "标记发货失败",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  // 处理交付操作
  const handleDeliveryAction = async (orderId: string, action: string, data?: any) => {
    setActionLoading(orderId);
    try {
      let status: any;
      let updateData: any = {};

      switch (action) {
        case 'process':
          status = 'processing';
          break;
        case 'ship':
          status = 'shipped';
          if (data?.logisticsInfo) {
            updateData.logisticsInfo = data.logisticsInfo;
          }
          if (data?.virtualContent) {
            updateData.virtualContent = data.virtualContent;
          }
          break;
        case 'deliver':
          status = 'delivered';
          break;
        case 'complete':
          status = 'completed';
          break;
        case 'fail':
          status = 'failed';
          if (data?.failureReason) {
            updateData.failureReason = data.failureReason;
          }
          break;
        case 'cancel':
          status = 'cancelled';
          break;
        default:
          throw new Error('未知操作');
      }

      await updateDeliveryStatusAPI(orderId, {
        status,
        ...updateData,
        adminRemark: data?.adminRemark,
      });

      toast({
        title: "操作成功",
        description: `交付订单状态已更新为 ${getStatusText(status)}`,
      });

      // 刷新数据
      await loadDeliveryOrders();
    } catch (error: any) {
      console.error('❌ Failed to update delivery status:', error);
      toast({
        title: "操作失败",
        description: error.message || "更新交付状态失败",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  // 获取状态文本
  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      pending: '待处理',
      processing: '处理中',
      shipped: '已发货',
      delivered: '已送达',
      completed: '已完成',
      failed: '失败',
      cancelled: '已取消',
    };
    return statusMap[status] || status;
  };

  // 获取状态颜色
  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      completed: 'bg-gray-100 text-gray-800',
      failed: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800',
    };
    return colorMap[status] || 'bg-gray-100 text-gray-800';
  };

  // 获取交付方式图标
  const getDeliveryMethodIcon = (method: string) => {
    switch (method) {
      case 'express':
        return <Truck className="h-4 w-4" />;
      case 'email':
        return <Mail className="h-4 w-4" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  // 过滤订单
  const filteredOrders = orders.filter(order => {
    const matchesSearch = !searchTerm || 
      order.orderSn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.deliverySn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.user?.nickname?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>加载交付订单数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总交付订单</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              今日新增 {stats?.today || 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">待处理</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.pending || 0}</div>
            <p className="text-xs text-muted-foreground">
              处理中 {stats?.processing || 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">已发货</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.shipped || 0}</div>
            <p className="text-xs text-muted-foreground">
              已送达 {stats?.delivered || 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">已完成</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.completed || 0}</div>
            <p className="text-xs text-muted-foreground">
              失败 {stats?.failed || 0}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 操作栏 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>交付订单管理</CardTitle>
              <CardDescription>
                管理商品兑换订单的交付流程，包括虚拟商品和实物商品的交付
              </CardDescription>
            </div>
            <Button 
              onClick={handleRefresh} 
              disabled={refreshing}
              variant="outline"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="搜索订单号、交付单号、商品名称或用户昵称..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="筛选状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="pending">待处理</SelectItem>
                <SelectItem value="processing">处理中</SelectItem>
                <SelectItem value="shipped">已发货</SelectItem>
                <SelectItem value="delivered">已送达</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
                <SelectItem value="failed">失败</SelectItem>
                <SelectItem value="cancelled">已取消</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 订单列表 */}
          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-8">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">暂无交付订单数据</p>
                <p className="text-sm text-gray-400 mt-2">
                  当兑换订单审核通过后，系统会自动创建交付订单
                </p>
              </div>
            ) : (
              filteredOrders.map((order) => (
                <Card key={order.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          {order.product?.mainImage ? (
                            <img
                              src={order.product.mainImage}
                              alt={order.productName}
                              className="h-12 w-12 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="h-12 w-12 rounded-lg bg-gray-200 flex items-center justify-center">
                              <Package className="h-6 w-6 text-gray-400" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {order.productName}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              {order.productType === 'physical' ? '实物' : '虚拟'}
                            </Badge>
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span>订单号: {order.orderSn}</span>
                            <span>交付单号: {order.deliverySn}</span>
                            <span>用户: {order.user?.nickname || '未知'}</span>
                          </div>
                          <div className="flex items-center space-x-2 mt-1">
                            {getDeliveryMethodIcon(order.deliveryMethod)}
                            <span className="text-xs text-gray-500">
                              {order.deliveryMethod === 'express' ? '快递配送' : 
                               order.deliveryMethod === 'email' ? '邮件交付' : '自动交付'}
                            </span>
                            <span className="text-xs text-gray-400">
                              创建于 {new Date(order.createdAt).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge className={getStatusColor(order.status)}>
                          {getStatusText(order.status)}
                        </Badge>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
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
                              onClick={() => handleDeliveryAction(order.id, 'process')}
                              disabled={actionLoading === order.id}
                            >
                              开始处理
                            </Button>
                          )}
                          {order.status === 'processing' && (
                            <Button
                              size="sm"
                              onClick={() => openShippingDialog(order)}
                              disabled={actionLoading === order.id}
                            >
                              标记发货
                            </Button>
                          )}
                          {order.status === 'shipped' && (
                            <Button
                              size="sm"
                              onClick={() => handleDeliveryAction(order.id, 'deliver')}
                              disabled={actionLoading === order.id}
                            >
                              确认送达
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* 订单详情弹窗 */}
      <Dialog open={showOrderDetail} onOpenChange={setShowOrderDetail}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>交付订单详情</DialogTitle>
            <DialogDescription>
              查看和管理交付订单的详细信息
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              {/* 基本信息 */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">订单号</label>
                  <p className="text-sm text-gray-900">{selectedOrder.orderSn}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">交付单号</label>
                  <p className="text-sm text-gray-900">{selectedOrder.deliverySn}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">商品名称</label>
                  <p className="text-sm text-gray-900">{selectedOrder.productName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">商品类型</label>
                  <p className="text-sm text-gray-900">
                    {selectedOrder.productType === 'physical' ? '实物商品' : '虚拟商品'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">交付方式</label>
                  <p className="text-sm text-gray-900">
                    {selectedOrder.deliveryMethod === 'express' ? '快递配送' : 
                     selectedOrder.deliveryMethod === 'email' ? '邮件交付' : '自动交付'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">当前状态</label>
                  <Badge className={getStatusColor(selectedOrder.status)}>
                    {getStatusText(selectedOrder.status)}
                  </Badge>
                </div>
              </div>

              {/* 用户信息 */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">用户信息</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-500">昵称</label>
                    <p className="text-sm">{selectedOrder.user?.nickname || '未知'}</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">手机号</label>
                    <p className="text-sm">{selectedOrder.user?.mobile || '未提供'}</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">邮箱</label>
                    <p className="text-sm">{selectedOrder.user?.email || '未提供'}</p>
                  </div>
                </div>
              </div>

              {/* 交付信息 */}
              {selectedOrder.deliveryInfo && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">交付信息</h4>
                  <pre className="text-xs bg-gray-50 p-3 rounded border overflow-auto">
                    {JSON.stringify(selectedOrder.deliveryInfo, null, 2)}
                  </pre>
                </div>
              )}

              {/* 物流信息 */}
              {selectedOrder.logisticsInfo && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">物流信息</h4>
                  <pre className="text-xs bg-gray-50 p-3 rounded border overflow-auto">
                    {JSON.stringify(selectedOrder.logisticsInfo, null, 2)}
                  </pre>
                </div>
              )}

              {/* 虚拟商品内容 */}
              {selectedOrder.virtualContent && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">虚拟商品内容</h4>
                  <pre className="text-xs bg-gray-50 p-3 rounded border overflow-auto">
                    {JSON.stringify(selectedOrder.virtualContent, null, 2)}
                  </pre>
                </div>
              )}

              {/* 备注信息 */}
              {(selectedOrder.adminRemark || selectedOrder.userRemark || selectedOrder.failureReason) && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">备注信息</h4>
                  {selectedOrder.adminRemark && (
                    <div className="mb-2">
                      <label className="text-xs text-gray-500">管理员备注</label>
                      <p className="text-sm">{selectedOrder.adminRemark}</p>
                    </div>
                  )}
                  {selectedOrder.userRemark && (
                    <div className="mb-2">
                      <label className="text-xs text-gray-500">用户备注</label>
                      <p className="text-sm">{selectedOrder.userRemark}</p>
                    </div>
                  )}
                  {selectedOrder.failureReason && (
                    <div className="mb-2">
                      <label className="text-xs text-gray-500">失败原因</label>
                      <p className="text-sm text-red-600">{selectedOrder.failureReason}</p>
                    </div>
                  )}
                </div>
              )}

              {/* 时间信息 */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">时间记录</h4>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="text-gray-500">创建时间</label>
                    <p>{new Date(selectedOrder.createdAt).toLocaleString()}</p>
                  </div>
                  {selectedOrder.processedAt && (
                    <div>
                      <label className="text-gray-500">处理时间</label>
                      <p>{new Date(selectedOrder.processedAt).toLocaleString()}</p>
                    </div>
                  )}
                  {selectedOrder.shippedAt && (
                    <div>
                      <label className="text-gray-500">发货时间</label>
                      <p>{new Date(selectedOrder.shippedAt).toLocaleString()}</p>
                    </div>
                  )}
                  {selectedOrder.deliveredAt && (
                    <div>
                      <label className="text-gray-500">送达时间</label>
                      <p>{new Date(selectedOrder.deliveredAt).toLocaleString()}</p>
                    </div>
                  )}
                  {selectedOrder.completedAt && (
                    <div>
                      <label className="text-gray-500">完成时间</label>
                      <p>{new Date(selectedOrder.completedAt).toLocaleString()}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 发货对话框 */}
      <Dialog open={showShippingDialog} onOpenChange={setShowShippingDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>标记发货</DialogTitle>
            <DialogDescription>
              {selectedOrder && (
                <>
                  订单号: {selectedOrder.orderSn}<br />
                  商品: {selectedOrder.productName}<br />
                  交付单号: {selectedOrder.deliverySn}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="shipping-company">快递公司 *</Label>
              <Input
                id="shipping-company"
                placeholder="请输入快递公司名称"
                value={shippingInfo.company}
                onChange={(e) => setShippingInfo(prev => ({ ...prev, company: e.target.value }))}
              />
            </div>
            
            <div>
              <Label htmlFor="tracking-number">快递单号 *</Label>
              <Input
                id="tracking-number"
                placeholder="请输入快递单号"
                value={shippingInfo.trackingNumber}
                onChange={(e) => setShippingInfo(prev => ({ ...prev, trackingNumber: e.target.value }))}
              />
            </div>
            
            <div>
              <Label htmlFor="shipping-remark">发货备注</Label>
              <Textarea
                id="shipping-remark"
                placeholder="请输入发货备注（可选）"
                value={shippingInfo.adminRemark}
                onChange={(e) => setShippingInfo(prev => ({ ...prev, adminRemark: e.target.value }))}
                rows={3}
              />
            </div>
            
            <div className="flex justify-end space-x-2">
              <Button 
                variant="outline" 
                onClick={() => setShowShippingDialog(false)}
                disabled={actionLoading !== null}
              >
                取消
              </Button>
              <Button 
                onClick={handleShipping}
                disabled={actionLoading !== null || !shippingInfo.company || !shippingInfo.trackingNumber}
              >
                {actionLoading !== null ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    发货中...
                  </>
                ) : (
                  <>
                    <Truck className="h-4 w-4 mr-2" />
                    确认发货
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
