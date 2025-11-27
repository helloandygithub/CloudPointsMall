import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Package,
  Search,
  Filter,
  Download,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  Edit,
  Image as ImageIcon,
  User,
  Calendar,
  DollarSign,
  Coins
} from "lucide-react";

interface PointsOrder {
  id: string;
  userId: string;
  userInfo: {
    nickname: string;
    mobile: string;
    avatar: string;
  };
  type: 'share_order' | 'cloud_subsidy' | 'register_bonus' | 'referral_bonus';
  title: string;
  description: string;
  orderNumber?: string;
  orderAmount?: number;
  cloudProvider?: string;
  imageUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  suggestedPoints: number;
  actualPoints?: number;
  auditRemark?: string;
  auditedBy?: string;
  auditedAt?: string;
  createdAt: string;
}

export function PointsOrderManagement() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<PointsOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [auditingOrder, setAuditingOrder] = useState<string | null>(null);
  const [auditPoints, setAuditPoints] = useState<string>('');
  const [auditComment, setAuditComment] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // 加载积分申请订单数据
  const loadPointsOrders = async () => {
    try {
      // 基于你现有的审核数据结构
      const mockOrders: PointsOrder[] = [
        {
          id: '1',
          userId: 'aef9d4cd-02a1-4343-b8e7-ec5a79b1f918',
          userInfo: { nickname: '张三', mobile: '138****1234', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face' },
          type: 'share_order',
          title: '晒单积分申请',
          description: '用户提交了购买凭证截图，消费金额：¥1,299',
          orderNumber: 'TB202511250001',
          orderAmount: 1299,
          imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop',
          status: 'pending',
          suggestedPoints: 195,
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          userId: 'bef9d4cd-02a1-4343-b8e7-ec5a79b1f919',
          userInfo: { nickname: '李四', mobile: '139****5678', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face' },
          type: 'cloud_subsidy',
          title: '国补上云积分申请',
          description: '用户提交了上云订单号，订单金额：¥2,580',
          orderNumber: 'ALI202511250002',
          cloudProvider: '阿里云',
          orderAmount: 2580,
          imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop',
          status: 'pending',
          suggestedPoints: 516,
          createdAt: new Date(Date.now() - 3600000).toISOString()
        },
        {
          id: '3',
          userId: 'cef9d4cd-02a1-4343-b8e7-ec5a79b1f920',
          userInfo: { nickname: '王五', mobile: '150****9012', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face' },
          type: 'share_order',
          title: '晒单积分申请',
          description: '用户提交了购买凭证截图，消费金额：¥899',
          orderNumber: 'JD202511240003',
          orderAmount: 899,
          status: 'approved',
          suggestedPoints: 135,
          actualPoints: 150,
          auditRemark: '根据消费金额发放积分',
          auditedBy: '管理员A',
          auditedAt: new Date(Date.now() - 86400000).toISOString(),
          createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
        },
        {
          id: '4',
          userId: 'def9d4cd-02a1-4343-b8e7-ec5a79b1f921',
          userInfo: { nickname: '赵六', mobile: '186****3456', avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face' },
          type: 'register_bonus',
          title: '新用户注册积分',
          description: '新用户注册奖励积分',
          status: 'approved',
          suggestedPoints: 100,
          actualPoints: 100,
          auditRemark: '新用户注册奖励',
          auditedBy: '系统自动',
          auditedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
          createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
        }
      ];
      setOrders(mockOrders);
    } catch (error) {
      console.error("Failed to load points orders:", error);
      toast({
        title: "加载失败",
        description: "无法加载积分申请订单，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 审核处理
  const handleAuditAction = async (orderId: string, action: 'approve' | 'reject', points?: number, remark: string = '') => {
    try {
      const order = orders.find(o => o.id === orderId);
      if (!order) return;

      // 如果是通过审核且需要积分，检查积分是否已填写
      if (action === 'approve' && (order.type === 'share_order' || order.type === 'cloud_subsidy')) {
        if (!points || points <= 0) {
          toast({
            title: "请填写积分",
            description: "审核通过需要填写发放的积分数量",
            variant: "destructive",
          });
          return;
        }
      }

      // 更新订单状态
      setOrders(prev => prev.map(o => 
        o.id === orderId 
          ? { 
              ...o, 
              status: action === 'approve' ? 'approved' : 'rejected',
              auditRemark: remark,
              actualPoints: action === 'approve' ? points : 0,
              auditedAt: new Date().toISOString(),
              auditedBy: '当前管理员'
            }
          : o
      ));

      // 重置审核表单
      setAuditingOrder(null);
      setAuditPoints('');
      setAuditComment('');

      toast({
        title: action === 'approve' ? "审核通过" : "审核驳回",
        description: action === 'approve' 
          ? `${order.title}已通过，发放积分：${points}` 
          : `${order.title}已驳回`,
      });
    } catch (error) {
      console.error("Failed to audit order:", error);
      toast({
        title: "审核失败",
        description: "审核操作失败，请稍后重试",
        variant: "destructive",
      });
    }
  };

  // 开始审核
  const startAudit = (orderId: string, order: PointsOrder) => {
    setAuditingOrder(orderId);
    // 使用建议积分作为默认值
    if (order.suggestedPoints) {
      setAuditPoints(order.suggestedPoints.toString());
    } else if (order.type === 'share_order') {
      // 根据消费金额计算建议积分（消费金额的15%）
      const suggested = order.orderAmount ? Math.round(order.orderAmount * 0.15) : 200;
      setAuditPoints(suggested.toString());
    } else if (order.type === 'cloud_subsidy') {
      // 根据订单金额计算建议积分（订单金额的20%）
      const suggested = order.orderAmount ? Math.round(order.orderAmount * 0.20) : 500;
      setAuditPoints(suggested.toString());
    } else {
      setAuditPoints('');
    }
    setAuditComment('');
  };

  // 取消审核
  const cancelAudit = () => {
    setAuditingOrder(null);
    setAuditPoints('');
    setAuditComment('');
  };

  // 筛选订单
  const filteredOrders = orders.filter(order => {
    const matchesSearch = !searchTerm || 
      order.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.userInfo.nickname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || order.status === statusFilter;
    const matchesType = !typeFilter || order.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  // 获取类型标签
  const getTypeLabel = (type: string) => {
    const typeMap = {
      share_order: '晒单奖励',
      cloud_subsidy: '国补上云',
      register_bonus: '注册奖励',
      referral_bonus: '推荐奖励'
    };
    return typeMap[type as keyof typeof typeMap] || type;
  };

  // 获取状态标签
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: 'secondary' as const, label: '待审核' },
      approved: { variant: 'default' as const, label: '已通过' },
      rejected: { variant: 'destructive' as const, label: '已驳回' }
    };
    const config = statusConfig[status as keyof typeof statusConfig];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  useEffect(() => {
    loadPointsOrders();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载积分申请订单中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 订单统计 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">总申请数</p>
                <p className="text-3xl font-bold text-blue-700">{orders.length}</p>
                <p className="text-xs text-slate-500 mt-1">累计申请订单</p>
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
                <p className="text-sm text-orange-600 font-medium">待审核</p>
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

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">已通过</p>
                <p className="text-3xl font-bold text-green-700">
                  {orders.filter(o => o.status === 'approved').length}
                </p>
                <p className="text-xs text-slate-500 mt-1">审核通过</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-amber-600 font-medium">发放积分</p>
                <p className="text-3xl font-bold text-amber-700">
                  {orders.filter(o => o.status === 'approved').reduce((sum, o) => sum + (o.actualPoints || 0), 0)}
                </p>
                <p className="text-xs text-slate-500 mt-1">累计发放</p>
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
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">全部类型</option>
                <option value="share_order">晒单奖励</option>
                <option value="cloud_subsidy">国补上云</option>
                <option value="register_bonus">注册奖励</option>
                <option value="referral_bonus">推荐奖励</option>
              </select>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">全部状态</option>
                <option value="pending">待审核</option>
                <option value="approved">已通过</option>
                <option value="rejected">已驳回</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 订单列表 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            积分申请订单
          </CardTitle>
          <CardDescription>管理用户的积分申请和审核</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-500 mb-2">暂无申请订单</p>
              <p className="text-sm text-slate-400">没有找到符合条件的订单</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left p-3 font-medium text-slate-600">类型</th>
                    <th className="text-left p-3 font-medium text-slate-600">用户</th>
                    <th className="text-left p-3 font-medium text-slate-600">详情</th>
                    <th className="text-left p-3 font-medium text-slate-600">积分</th>
                    <th className="text-left p-3 font-medium text-slate-600">凭证</th>
                    <th className="text-left p-3 font-medium text-slate-600">状态</th>
                    <th className="text-left p-3 font-medium text-slate-600">时间</th>
                    <th className="text-left p-3 font-medium text-slate-600">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="p-3">
                        <Badge variant="outline">
                          {getTypeLabel(order.type)}
                        </Badge>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <img 
                            src={order.userInfo.avatar} 
                            alt={order.userInfo.nickname}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <div>
                            <p className="text-sm font-medium">{order.userInfo.nickname}</p>
                            <p className="text-xs text-slate-500">{order.userInfo.mobile}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="max-w-48">
                          <p className="text-sm text-slate-700 truncate">{order.description}</p>
                          {order.orderNumber && (
                            <p className="text-xs text-slate-500">订单: {order.orderNumber}</p>
                          )}
                          {order.orderAmount && (
                            <p className="text-xs text-slate-600 font-medium">金额: ¥{order.orderAmount}</p>
                          )}
                          {order.cloudProvider && (
                            <p className="text-xs text-slate-500">云商: {order.cloudProvider}</p>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="text-sm">
                          {order.status === 'approved' ? (
                            <div className="text-green-600 font-medium">
                              +{order.actualPoints}
                            </div>
                          ) : order.status === 'pending' ? (
                            <div className="text-orange-600">
                              建议: {order.suggestedPoints}
                            </div>
                          ) : (
                            <div className="text-slate-400">-</div>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        {order.imageUrl ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setPreviewImage(order.imageUrl!)}
                            className="p-1"
                          >
                            <ImageIcon className="h-4 w-4 text-blue-500" />
                          </Button>
                        ) : (
                          <span className="text-xs text-slate-400">无</span>
                        )}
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
                        {order.status === 'pending' ? (
                          auditingOrder === order.id ? (
                            <div className="space-y-2 min-w-48">
                              {/* 积分输入 */}
                              {(order.type === 'share_order' || order.type === 'cloud_subsidy') && (
                                <div>
                                  <label className="text-xs text-slate-600">发放积分:</label>
                                  <input
                                    type="number"
                                    value={auditPoints}
                                    onChange={(e) => setAuditPoints(e.target.value)}
                                    placeholder="请输入积分数量"
                                    className="w-full px-2 py-1 text-xs border rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                  />
                                </div>
                              )}
                              {/* 审核备注 */}
                              <div>
                                <label className="text-xs text-slate-600">审核备注:</label>
                                <input
                                  type="text"
                                  value={auditComment}
                                  onChange={(e) => setAuditComment(e.target.value)}
                                  placeholder="可选，填写审核说明"
                                  className="w-full px-2 py-1 text-xs border rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                />
                              </div>
                              {/* 操作按钮 */}
                              <div className="flex items-center gap-1">
                                <Button 
                                  size="sm"
                                  onClick={() => handleAuditAction(
                                    order.id, 
                                    'approve', 
                                    parseInt(auditPoints) || 0,
                                    auditComment
                                  )}
                                  className="h-6 px-2 text-xs bg-green-600 hover:bg-green-700"
                                >
                                  通过
                                </Button>
                                <Button 
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleAuditAction(order.id, 'reject', 0, auditComment || '不符合审核标准')}
                                  className="h-6 px-2 text-xs border-red-200 text-red-600 hover:bg-red-50"
                                >
                                  驳回
                                </Button>
                                <Button 
                                  size="sm"
                                  variant="ghost"
                                  onClick={cancelAudit}
                                  className="h-6 px-2 text-xs"
                                >
                                  取消
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1">
                              <Button 
                                size="sm"
                                onClick={() => startAudit(order.id, order)}
                                className="h-7 px-2 bg-blue-600 hover:bg-blue-700"
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button 
                                size="sm"
                                variant="outline"
                                onClick={() => handleAuditAction(order.id, 'reject', 0, '快速驳回')}
                                className="h-7 px-2 border-red-200 text-red-600 hover:bg-red-50"
                              >
                                <XCircle className="h-3 w-3" />
                              </Button>
                            </div>
                          )
                        ) : (
                          <div className="text-xs">
                            <span className="text-slate-400">已处理</span>
                            {order.actualPoints && (
                              <div className="text-green-600 font-medium">
                                积分: {order.actualPoints}
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 图片预览弹窗 */}
      {previewImage && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-4xl max-h-4xl p-4">
            <img 
              src={previewImage} 
              alt="审核凭证"
              className="max-w-full max-h-full object-contain rounded-lg"
            />
            <Button
              variant="ghost"
              className="absolute top-2 right-2 text-white hover:bg-white/20"
              onClick={() => setPreviewImage(null)}
            >
              <XCircle className="h-6 w-6" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
