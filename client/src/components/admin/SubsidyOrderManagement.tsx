// 补贴申请订单管理组件（完全基于积分管理的成功方案）

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  fetchSubsidyOrdersFromAPI,
  createSubsidyOrderAPI,
  approveSubsidyOrderAPI,
  rejectSubsidyOrderAPI,
  markSubsidyOrderAsPaidAPI,
  deleteSubsidyOrderAPI,
  fetchSubsidyOrderStatsFromAPI,
  type SubsidyApplicationOrder,
  type SubsidyOrderStats
} from "@/lib/subsidyOrdersApi";
import {
  Search,
  Filter,
  Plus,
  Eye,
  Edit,
  Trash2,
  Check,
  X,
  DollarSign,
  Clock,
  Users,
  TrendingUp,
  FileText,
  Download
} from "lucide-react";

// 状态颜色映射（基于积分管理的设计）
const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending': return 'bg-yellow-100 text-yellow-800';
    case 'approved': return 'bg-green-100 text-green-800';
    case 'rejected': return 'bg-red-100 text-red-800';
    case 'paid': return 'bg-blue-100 text-blue-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'pending': return '待审批';
    case 'approved': return '已批准';
    case 'rejected': return '已拒绝';
    case 'paid': return '已支付';
    default: return '未知状态';
  }
};

export function SubsidyOrderManagement() {
  // 状态管理（完全按照积分管理的模式）
  const { toast } = useToast();
  const [orders, setOrders] = useState<SubsidyApplicationOrder[]>([]);
  const [stats, setStats] = useState<SubsidyOrderStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<SubsidyApplicationOrder | null>(null);
  const [showOrderDetail, setShowOrderDetail] = useState(false);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [newOrder, setNewOrder] = useState({
    userId: '',
    userName: '',
    subsidyActivityId: '',
    subsidyActivityTitle: '',
    requestedAmount: 0,
    applicationReason: '',
    supportingDocuments: [] as string[]
  });

  // 加载补贴申请订单数据（完全按照积分管理的经典模式）
  const loadOrders = async () => {
    try {
      setLoading(true);
      console.log('🔄 管理后台加载补贴申请订单数据...');
      const ordersData = await fetchSubsidyOrdersFromAPI(statusFilter, undefined, searchTerm);
      console.log('✅ 管理后台获取到补贴申请订单:', ordersData.length);
      setOrders(ordersData);
      
      toast({
        title: "加载成功",
        description: `已加载 ${ordersData.length} 个补贴申请订单`,
      });
    } catch (error) {
      console.error("❌ 管理后台加载补贴申请订单失败:", error);
      toast({
        title: "加载失败",
        description: "无法加载补贴申请订单数据，请检查网络连接",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 加载统计数据
  const loadStats = async () => {
    try {
      console.log('📊 管理后台加载补贴申请订单统计...');
      const statsData = await fetchSubsidyOrderStatsFromAPI();
      console.log('✅ 管理后台获取到统计数据:', statsData);
      setStats(statsData);
    } catch (error) {
      console.error("❌ 管理后台加载统计数据失败:", error);
    }
  };

  // 创建补贴申请订单
  const handleCreateOrder = async () => {
    if (!newOrder.userName || !newOrder.subsidyActivityTitle || !newOrder.applicationReason || newOrder.requestedAmount <= 0) {
      toast({
        title: "创建失败",
        description: "请填写完整的申请信息",
        variant: "destructive",
      });
      return;
    }

    try {
      console.log('🆕 管理后台创建补贴申请订单...');
      
      const orderData = {
        userId: newOrder.userId || `user_${Date.now()}`,
        userName: newOrder.userName,
        subsidyActivityId: newOrder.subsidyActivityId || `activity_${Date.now()}`,
        subsidyActivityTitle: newOrder.subsidyActivityTitle,
        requestedAmount: newOrder.requestedAmount,
        applicationReason: newOrder.applicationReason,
        supportingDocuments: newOrder.supportingDocuments
      };
      
      await createSubsidyOrderAPI(orderData);
      console.log('✅ 管理后台创建补贴申请订单成功');
      
      toast({
        title: "创建成功",
        description: `补贴申请订单已创建`,
      });
      
      // 重新加载订单列表
      await loadOrders();
      await loadStats();
      
      // 关闭弹窗并重置表单
      setShowOrderForm(false);
      setNewOrder({
        userId: '',
        userName: '',
        subsidyActivityId: '',
        subsidyActivityTitle: '',
        requestedAmount: 0,
        applicationReason: '',
        supportingDocuments: []
      });
    } catch (error: any) {
      console.error("❌ 管理后台创建补贴申请订单失败:", error);
      toast({
        title: "创建失败",
        description: error.message || "创建补贴申请订单时发生错误",
        variant: "destructive",
      });
    }
  };

  // 处理订单操作（扩展积分管理的操作模式）
  const handleOrderAction = async (orderId: string, action: 'approve' | 'reject' | 'pay' | 'delete', comment?: string) => {
    try {
      console.log(`🔄 管理后台${action}补贴申请订单:`, orderId);
      
      switch (action) {
        case 'approve':
          await approveSubsidyOrderAPI(orderId, comment, 'admin');
          toast({ title: "操作成功", description: "补贴申请订单已批准" });
          break;
        case 'reject':
          await rejectSubsidyOrderAPI(orderId, comment, 'admin');
          toast({ title: "操作成功", description: "补贴申请订单已拒绝" });
          break;
        case 'pay':
          await markSubsidyOrderAsPaidAPI(orderId, 'admin');
          toast({ title: "操作成功", description: "补贴申请订单已标记为已支付" });
          break;
        case 'delete':
          await deleteSubsidyOrderAPI(orderId);
          toast({ title: "操作成功", description: "补贴申请订单已删除" });
          break;
      }
      
      // 重新加载数据
      await loadOrders();
      await loadStats();
      
      // 如果是删除操作且当前显示的是被删除的订单，关闭详情
      if (action === 'delete' && selectedOrder?.id === orderId) {
        setShowOrderDetail(false);
        setSelectedOrder(null);
      }
    } catch (error: any) {
      console.error(`❌ 管理后台${action}补贴申请订单失败:`, error);
      toast({
        title: "操作失败",
        description: error.message || `${action}补贴申请订单时发生错误`,
        variant: "destructive",
      });
    }
  };

  // 筛选订单
  const filteredOrders = orders.filter(order => {
    const matchesSearch = !searchTerm || 
      order.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.subsidyActivityTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.applicationReason.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // 组件挂载时加载数据
  useEffect(() => {
    loadOrders();
    loadStats();
  }, [statusFilter, searchTerm]);

  // 订单详情渲染
  const renderOrderDetail = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold">补贴申请订单详情</h3>
          <Button variant="ghost" onClick={() => setShowOrderDetail(false)}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-600">订单编号</label>
              <p className="text-sm font-mono">{selectedOrder?.id}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-slate-600">申请人</label>
              <p className="text-sm">{selectedOrder?.userName}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-slate-600">补贴活动</label>
              <p className="text-sm">{selectedOrder?.subsidyActivityTitle}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-slate-600">申请金额</label>
              <p className="text-lg font-semibold text-green-600">¥{selectedOrder?.requestedAmount}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-600">申请理由</label>
              <p className="text-sm bg-gray-50 p-3 rounded">{selectedOrder?.applicationReason}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-600">状态</label>
              <div className="mt-1">
                <Badge className={getStatusColor(selectedOrder?.status || '')}>
                  {getStatusText(selectedOrder?.status || '')}
                </Badge>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-600">支持文件</label>
              <div className="space-y-1">
                {selectedOrder?.supportingDocuments?.map((doc, index) => (
                  <p key={index} className="text-sm text-blue-600">{doc}</p>
                )) || <p className="text-sm text-gray-500">无</p>}
              </div>
            </div>

            {selectedOrder?.reviewerComment && (
              <div>
                <label className="text-sm font-medium text-slate-600">审核意见</label>
                <p className="text-sm bg-gray-50 p-3 rounded">{selectedOrder.reviewerComment}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-slate-600">创建时间</label>
                <p className="text-sm">{new Date(selectedOrder?.createdAt || '').toLocaleString()}</p>
              </div>
              {selectedOrder?.reviewedAt && (
                <div>
                  <label className="text-sm font-medium text-slate-600">审核时间</label>
                  <p className="text-sm">{new Date(selectedOrder.reviewedAt).toLocaleString()}</p>
                </div>
              )}
            </div>

            {/* 操作按钮 */}
            <div className="flex gap-2 pt-4 border-t">
              {selectedOrder?.status === 'pending' && (
                <>
                  <Button 
                    onClick={() => handleOrderAction(selectedOrder.id, 'approve', '申请材料齐全，符合补贴条件')}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    批准申请
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => handleOrderAction(selectedOrder.id, 'reject', '申请材料不完整或不符合条件')}
                    className="text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <X className="h-4 w-4 mr-2" />
                    拒绝申请
                  </Button>
                </>
              )}
              
              {selectedOrder?.status === 'approved' && (
                <Button 
                  onClick={() => handleOrderAction(selectedOrder.id, 'pay')}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <DollarSign className="h-4 w-4 mr-2" />
                  标记已支付
                </Button>
              )}
              
              <Button 
                variant="outline"
                className="text-red-600 border-red-200 hover:bg-red-50"
                onClick={() => handleOrderAction(selectedOrder?.id || '', 'delete')}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                删除订单
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">总订单数</p>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
                <FileText className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">待审批</p>
                  <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">已批准</p>
                  <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
                </div>
                <Check className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">总金额</p>
                  <p className="text-2xl font-bold text-blue-600">¥{stats.totalAmount.toLocaleString()}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 主要内容区域 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>补贴申请订单管理</CardTitle>
              <CardDescription>管理所有补贴申请订单的审批和处理</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                className="gap-2"
                onClick={() => {
                  setShowOrderForm(true);
                }}
              >
                <Plus className="h-4 w-4" />
                新建申请
              </Button>
              <Button variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                导出数据
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="搜索申请人、活动或理由..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border rounded-lg w-64"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg"
              >
                <option value="">全部状态</option>
                <option value="pending">待审批</option>
                <option value="approved">已批准</option>
                <option value="rejected">已拒绝</option>
                <option value="paid">已支付</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-500">加载补贴申请订单数据中...</p>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 mt-6">
              {filteredOrders.map((order) => {
                return (
                  <Card key={order.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold">{order.userName}</h3>
                            <Badge className={getStatusColor(order.status)}>
                              {getStatusText(order.status)}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-1">{order.subsidyActivityTitle}</p>
                          <p className="text-sm text-gray-500">申请金额: ¥{order.requestedAmount}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(order.createdAt).toLocaleString()}
                          </p>
                        </div>
                        
                        <div className="flex gap-1">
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
                            <>
                              <Button 
                                size="sm" 
                                variant="ghost"
                                className="text-green-600"
                                onClick={() => handleOrderAction(order.id, 'approve')}
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="ghost"
                                className="text-red-600"
                                onClick={() => handleOrderAction(order.id, 'reject')}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          
                          {order.status === 'approved' && (
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-blue-600"
                              onClick={() => handleOrderAction(order.id, 'pay')}
                            >
                              <DollarSign className="h-4 w-4" />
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

      {/* 订单详情弹窗 */}
      {showOrderDetail && renderOrderDetail()}

      {/* 创建订单弹窗 */}
      {showOrderForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">创建补贴申请订单</h3>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setNewOrder({
                      userId: 'user_test_001',
                      userName: '测试用户',
                      subsidyActivityId: 'activity_test_001',
                      subsidyActivityTitle: '[补贴活动] 新能源汽车购车补贴',
                      requestedAmount: 5000,
                      applicationReason: '购买新能源汽车，符合政府补贴政策要求',
                      supportingDocuments: ['购车发票.pdf', '身份证.jpg', '驾驶证.jpg']
                    });
                  }}
                >
                  填充测试数据
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowOrderForm(false)}
                >
                  ×
                </Button>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">申请人姓名</label>
                  <input 
                    type="text" 
                    value={newOrder.userName}
                    onChange={(e) => setNewOrder(prev => ({...prev, userName: e.target.value}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="请输入申请人姓名"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">申请金额</label>
                  <input 
                    type="number" 
                    value={newOrder.requestedAmount || ''}
                    onChange={(e) => setNewOrder(prev => ({...prev, requestedAmount: parseInt(e.target.value) || 0}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="申请补贴金额"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">补贴活动</label>
                <input 
                  type="text" 
                  value={newOrder.subsidyActivityTitle}
                  onChange={(e) => setNewOrder(prev => ({...prev, subsidyActivityTitle: e.target.value}))}
                  className="w-full mt-1 px-3 py-2 border rounded-lg"
                  placeholder="请输入补贴活动名称"
                />
              </div>

              <div>
                <label className="text-sm font-medium">申请理由</label>
                <textarea 
                  value={newOrder.applicationReason}
                  onChange={(e) => setNewOrder(prev => ({...prev, applicationReason: e.target.value}))}
                  className="w-full mt-1 px-3 py-2 border rounded-lg h-20"
                  placeholder="请详细说明申请补贴的理由"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <Button onClick={handleCreateOrder} className="flex-1">
                创建申请订单
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowOrderForm(false)}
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
