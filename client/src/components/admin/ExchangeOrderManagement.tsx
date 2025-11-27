import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { API_ENDPOINTS, apiGet, apiPut } from '@/lib/api';
import {
  ShoppingCart,
  Search,
  RefreshCw,
  Package,
  User,
  Calendar,
  Coins,
  Eye,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react";

interface ExchangeOrder {
  id: string;
  orderSn: string;
  userId: string;
  productId: string;
  productName: string;
  productType: 'physical' | 'virtual';
  pointCost: number;
  status: 'pending_audit' | 'approved' | 'rejected' | 'pending_ship' | 'shipped' | 'delivered' | 'completed';
  deliveryInfo?: any;
  logisticsInfo?: any;
  deliveryProof?: string;
  adminRemark?: string;
  auditTime?: string;
  deliveryTime?: string;
  createdAt: string;
}

export function ExchangeOrderManagement() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<ExchangeOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<ExchangeOrder | null>(null);
  const [showAuditDialog, setShowAuditDialog] = useState(false);
  const [auditAction, setAuditAction] = useState<'approve' | 'reject'>('approve');
  const [auditRemark, setAuditRemark] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // 加载兑换订单数据
  const loadExchangeOrders = async () => {
    try {
      setLoading(true);
      console.log('🔄 Loading exchange orders...');
      
      const response = await apiGet<{status: string, data: ExchangeOrder[], count: number}>(
        API_ENDPOINTS.orders.list
      );
      
      if (response.status === 'success') {
        setOrders(response.data);
        console.log('✅ Loaded exchange orders:', response.data.length);
      } else {
        throw new Error('Failed to load orders');
      }
    } catch (error) {
      console.error("❌ Failed to load exchange orders:", error);
      toast({
        title: "加载失败",
        description: "无法加载兑换订单数据",
        variant: "destructive",
      });
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExchangeOrders();
  }, []);

  // 处理审核操作
  const handleAudit = async () => {
    if (!selectedOrder) return;
    
    try {
      setActionLoading(selectedOrder.id);
      console.log(`🔄 ${auditAction === 'approve' ? 'Approving' : 'Rejecting'} order:`, selectedOrder.id);
      
      const response = await apiPut<{status: string, message?: string}>(`http://localhost:3001/api/admin-orders/audit/${selectedOrder.id}`, {
        action: auditAction,
        remark: auditRemark || undefined
      });
      
      if (response.status === 'success') {
        toast({
          title: "审核成功",
          description: `订单已${auditAction === 'approve' ? '通过' : '拒绝'}审核`,
        });
        
        // 重新加载订单列表
        await loadExchangeOrders();
        
        // 关闭对话框
        setShowAuditDialog(false);
        setSelectedOrder(null);
        setAuditRemark('');
      } else {
        throw new Error(response.message || '审核失败');
      }
    } catch (error: any) {
      console.error("❌ Failed to audit order:", error);
      toast({
        title: "审核失败",
        description: error.message || "无法完成审核操作",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  // 打开审核对话框
  const openAuditDialog = (order: ExchangeOrder, action: 'approve' | 'reject') => {
    setSelectedOrder(order);
    setAuditAction(action);
    setAuditRemark('');
    setShowAuditDialog(true);
  };

  // 过滤订单
  const filteredOrders = orders.filter(order => {
    const matchesSearch = !searchTerm || 
      order.orderSn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.userId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // 获取状态显示文本
  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending_audit': return '待审核';
      case 'approved': return '已通过';
      case 'rejected': return '已拒绝';
      case 'pending_ship': return '待发货';
      case 'shipped': return '已发货';
      case 'delivered': return '已送达';
      case 'completed': return '已完成';
      default: return status;
    }
  };

  // 获取状态颜色
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending_audit': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'pending_ship': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>加载兑换订单数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 页面标题和操作 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShoppingCart className="h-6 w-6" />
            兑换订单管理
          </h1>
          <p className="text-gray-600 mt-1">管理用户的积分兑换订单</p>
        </div>
        <Button onClick={loadExchangeOrders} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          刷新
        </Button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <ShoppingCart className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">总订单数</p>
                <p className="text-2xl font-bold">{orders.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">待审核</p>
                <p className="text-2xl font-bold">
                  {orders.filter(o => o.status === 'pending_audit').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <User className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">已完成</p>
                <p className="text-2xl font-bold">
                  {orders.filter(o => o.status === 'completed').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Coins className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">总积分</p>
                <p className="text-2xl font-bold">
                  {orders.reduce((sum, order) => sum + order.pointCost, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 搜索和筛选 */}
      <Card>
        <CardHeader>
          <CardTitle>订单列表</CardTitle>
          <CardDescription>
            共 {filteredOrders.length} 个订单
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="搜索订单号、商品名称或用户ID..."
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
                <SelectItem value="pending_audit">待审核</SelectItem>
                <SelectItem value="approved">已通过</SelectItem>
                <SelectItem value="rejected">已拒绝</SelectItem>
                <SelectItem value="pending_ship">待发货</SelectItem>
                <SelectItem value="shipped">已发货</SelectItem>
                <SelectItem value="delivered">已送达</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 订单列表 */}
          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-8">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">暂无兑换订单数据</p>
                <p className="text-sm text-gray-400 mt-2">
                  {searchTerm || statusFilter !== 'all' ? '没有符合条件的订单' : '还没有用户进行积分兑换'}
                </p>
              </div>
            ) : (
              filteredOrders.map((order) => (
                <Card key={order.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        {/* 商品信息 */}
                        <div className="flex-shrink-0">
                          <div className="h-16 w-16 rounded-lg bg-gray-200 flex items-center justify-center">
                            <Package className="h-8 w-8 text-gray-400" />
                          </div>
                        </div>
                        
                        {/* 订单详情 */}
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-medium text-gray-900">{order.productName}</h3>
                            <Badge variant="outline" className="text-xs">
                              {order.productType === 'physical' ? '实物' : '虚拟'}
                            </Badge>
                            <Badge className={getStatusColor(order.status)}>
                              {getStatusText(order.status)}
                            </Badge>
                          </div>
                          
                          <div className="space-y-1 text-sm text-gray-600">
                            <div className="flex items-center space-x-4">
                              <span>订单号: {order.orderSn}</span>
                              <span>用户ID: {order.userId}</span>
                              <span className="flex items-center gap-1">
                                <Coins className="h-4 w-4 text-amber-600" />
                                {order.pointCost}积分
                              </span>
                            </div>
                            <div className="flex items-center space-x-4 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                创建: {new Date(order.createdAt).toLocaleString()}
                              </span>
                              {order.auditTime && (
                                <span>审核: {new Date(order.auditTime).toLocaleString()}</span>
                              )}
                            </div>
                            {order.adminRemark && (
                              <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                                <span className="font-medium text-gray-700">管理员备注: </span>
                                <span className="text-gray-600">{order.adminRemark}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {/* 操作按钮 */}
                      <div className="flex-shrink-0 space-x-2">
                        {order.status === 'pending_audit' && (
                          <>
                            <Button 
                              size="sm" 
                              onClick={() => openAuditDialog(order, 'approve')}
                              disabled={actionLoading === order.id}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              通过
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => openAuditDialog(order, 'reject')}
                              disabled={actionLoading === order.id}
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              拒绝
                            </Button>
                          </>
                        )}
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-1" />
                          查看详情
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* 审核对话框 */}
      <Dialog open={showAuditDialog} onOpenChange={setShowAuditDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {auditAction === 'approve' ? '通过审核' : '拒绝审核'}
            </DialogTitle>
            <DialogDescription>
              {selectedOrder && (
                <>
                  订单号: {selectedOrder.orderSn}<br />
                  商品: {selectedOrder.productName}<br />
                  积分: {selectedOrder.pointCost}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="audit-remark">审核备注</Label>
              <Textarea
                id="audit-remark"
                placeholder={auditAction === 'approve' ? '请输入通过原因（可选）' : '请输入拒绝原因'}
                value={auditRemark}
                onChange={(e) => setAuditRemark(e.target.value)}
                rows={3}
              />
            </div>
            
            <div className="flex justify-end space-x-2">
              <Button 
                variant="outline" 
                onClick={() => setShowAuditDialog(false)}
                disabled={actionLoading !== null}
              >
                取消
              </Button>
              <Button 
                onClick={handleAudit}
                disabled={actionLoading !== null}
                className={auditAction === 'approve' ? 'bg-green-600 hover:bg-green-700' : ''}
                variant={auditAction === 'reject' ? 'destructive' : 'default'}
              >
                {actionLoading !== null ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    处理中...
                  </>
                ) : (
                  <>
                    {auditAction === 'approve' ? (
                      <CheckCircle className="h-4 w-4 mr-2" />
                    ) : (
                      <XCircle className="h-4 w-4 mr-2" />
                    )}
                    确认{auditAction === 'approve' ? '通过' : '拒绝'}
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
