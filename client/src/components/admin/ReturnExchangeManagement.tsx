import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  RotateCcw,
  RefreshCw,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Search
} from "lucide-react";

interface ReturnExchange {
  id: string;
  orderNumber: string;
  type: 'return' | 'exchange';
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed';
  userId: string;
  userInfo: {
    nickname: string;
    mobile: string;
  };
  productInfo: {
    name: string;
    sku: string;
    quantity: number;
    price: number;
  };
  refundAmount?: number;
  description: string;
  images: string[];
  createdAt: string;
  processedAt?: string;
  processedBy?: string;
}

export function ReturnExchangeManagement() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const [returnExchanges, setReturnExchanges] = useState<ReturnExchange[]>([
    {
      id: '1',
      orderNumber: 'ORD202411250001',
      type: 'return',
      reason: '商品质量问题',
      status: 'pending',
      userId: 'user1',
      userInfo: {
        nickname: '张三',
        mobile: '138****1234'
      },
      productInfo: {
        name: 'iPhone 15 Pro',
        sku: 'IPH15P-256-BLU',
        quantity: 1,
        price: 8999
      },
      refundAmount: 8999,
      description: '收到商品后发现屏幕有划痕，要求退货退款',
      images: ['image1.jpg', 'image2.jpg'],
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      orderNumber: 'ORD202411240002',
      type: 'exchange',
      reason: '尺寸不合适',
      status: 'approved',
      userId: 'user2',
      userInfo: {
        nickname: '李四',
        mobile: '139****5678'
      },
      productInfo: {
        name: 'MacBook Pro',
        sku: 'MBP14-512-SLV',
        quantity: 1,
        price: 15999
      },
      description: '需要换成16寸版本',
      images: ['image3.jpg'],
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      processedAt: new Date(Date.now() - 3600000).toISOString(),
      processedBy: '客服小王'
    }
  ]);

  const loadReturnExchangeData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      toast({
        title: "加载失败",
        description: "无法加载退换货数据",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (id: string, action: 'approve' | 'reject') => {
    setReturnExchanges(prev => prev.map(item => 
      item.id === id 
        ? { 
            ...item, 
            status: action === 'approve' ? 'approved' : 'rejected',
            processedAt: new Date().toISOString(),
            processedBy: '当前用户'
          }
        : item
    ));
    
    toast({
      title: "操作成功",
      description: `退换货申请已${action === 'approve' ? '通过' : '驳回'}`,
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: 'secondary' as const, label: '待审核', icon: Clock },
      approved: { variant: 'default' as const, label: '已通过', icon: CheckCircle },
      rejected: { variant: 'destructive' as const, label: '已驳回', icon: XCircle },
      processing: { variant: 'outline' as const, label: '处理中', icon: RefreshCw },
      completed: { variant: 'outline' as const, label: '已完成', icon: CheckCircle }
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

  const getTypeBadge = (type: string) => {
    return (
      <Badge variant="outline">
        {type === 'return' ? '退货' : '换货'}
      </Badge>
    );
  };

  const filteredItems = returnExchanges.filter(item => {
    const matchesSearch = !searchTerm || 
      item.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.userInfo.nickname.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || item.status === statusFilter;
    const matchesType = !typeFilter || item.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  useEffect(() => {
    loadReturnExchangeData();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载退换货数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 退换货统计 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">总申请数</p>
                <p className="text-3xl font-bold text-blue-700">{returnExchanges.length}</p>
                <p className="text-xs text-slate-500 mt-1">退换货申请</p>
              </div>
              <RotateCcw className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium">待审核</p>
                <p className="text-3xl font-bold text-orange-700">{returnExchanges.filter(r => r.status === 'pending').length}</p>
                <p className="text-xs text-slate-500 mt-1">需要处理</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">已通过</p>
                <p className="text-3xl font-bold text-green-700">{returnExchanges.filter(r => r.status === 'approved').length}</p>
                <p className="text-xs text-slate-500 mt-1">审核通过</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 font-medium">退款金额</p>
                <p className="text-3xl font-bold text-red-700">¥{(returnExchanges.filter(r => r.refundAmount).reduce((sum, r) => sum + (r.refundAmount || 0), 0) / 10000).toFixed(1)}万</p>
                <p className="text-xs text-slate-500 mt-1">累计退款</p>
              </div>
              <RefreshCw className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 操作栏 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => loadReturnExchangeData()} disabled={loading} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                刷新数据
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="搜索订单号或用户..." 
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
                <option value="return">退货</option>
                <option value="exchange">换货</option>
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
                <option value="processing">处理中</option>
                <option value="completed">已完成</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 退换货列表 */}
      <div className="grid gap-4">
        {filteredItems.map((item) => (
          <Card key={item.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="font-semibold">订单号: {item.orderNumber}</h3>
                    {getTypeBadge(item.type)}
                    {getStatusBadge(item.status)}
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6 mb-4">
                    <div>
                      <h4 className="font-medium mb-2">用户信息</h4>
                      <div className="space-y-1 text-sm">
                        <p>用户: {item.userInfo.nickname}</p>
                        <p>手机: {item.userInfo.mobile}</p>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-2">商品信息</h4>
                      <div className="space-y-1 text-sm">
                        <p>商品: {item.productInfo.name}</p>
                        <p>SKU: {item.productInfo.sku}</p>
                        <p>数量: {item.productInfo.quantity}</p>
                        <p>价格: ¥{item.productInfo.price}</p>
                        {item.refundAmount && (
                          <p className="text-red-600 font-medium">退款金额: ¥{item.refundAmount}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <h4 className="font-medium mb-2">申请原因</h4>
                    <p className="text-sm text-slate-600 mb-2">{item.reason}</p>
                    <p className="text-sm text-slate-600">{item.description}</p>
                  </div>
                  
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span>申请时间: {new Date(item.createdAt).toLocaleString()}</span>
                    {item.processedAt && (
                      <>
                        <span>处理时间: {new Date(item.processedAt).toLocaleString()}</span>
                        <span>处理人: {item.processedBy}</span>
                      </>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline">
                    <Eye className="h-4 w-4" />
                  </Button>
                  {item.status === 'pending' && (
                    <>
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="text-green-600"
                        onClick={() => handleAction(item.id, 'approve')}
                      >
                        通过
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="text-red-600"
                        onClick={() => handleAction(item.id, 'reject')}
                      >
                        驳回
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
