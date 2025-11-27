import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Gift,
  Percent,
  Users,
  Zap,
  Plus,
  Edit,
  Trash2,
  Eye,
  Download,
  Search,
  Calendar,
  TrendingUp
} from "lucide-react";

interface Coupon {
  id: string;
  name: string;
  code: string;
  type: 'fixed' | 'percentage';
  value: number;
  minAmount: number;
  maxDiscount?: number;
  totalCount: number;
  usedCount: number;
  status: 'active' | 'inactive' | 'expired';
  startDate: string;
  endDate: string;
  createdAt: string;
}

interface GiftCard {
  id: string;
  name: string;
  value: number;
  totalCount: number;
  usedCount: number;
  status: 'active' | 'inactive';
  validDays: number;
  createdAt: string;
}

interface ReferralProgram {
  id: string;
  name: string;
  referrerReward: number;
  refereeReward: number;
  status: 'active' | 'inactive';
  totalReferrals: number;
  successfulReferrals: number;
  createdAt: string;
}

interface FlashSale {
  id: string;
  name: string;
  productId: string;
  productName: string;
  originalPrice: number;
  salePrice: number;
  stock: number;
  soldCount: number;
  status: 'upcoming' | 'active' | 'ended';
  startTime: string;
  endTime: string;
  createdAt: string;
}

export function MarketingManagement() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'coupons' | 'giftcards' | 'referral' | 'flashsale'>('overview');
  const [loading, setLoading] = useState(true);

  const [coupons, setCoupons] = useState<Coupon[]>([
    {
      id: '1',
      name: '新用户专享券',
      code: 'NEWUSER100',
      type: 'fixed',
      value: 100,
      minAmount: 500,
      totalCount: 1000,
      usedCount: 234,
      status: 'active',
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      name: '满减优惠券',
      code: 'SAVE20',
      type: 'percentage',
      value: 20,
      minAmount: 200,
      maxDiscount: 50,
      totalCount: 500,
      usedCount: 89,
      status: 'active',
      startDate: '2024-02-01',
      endDate: '2024-06-30',
      createdAt: new Date(Date.now() - 86400000).toISOString()
    }
  ]);

  const [giftCards, setGiftCards] = useState<GiftCard[]>([
    {
      id: '1',
      name: '100元礼品卡',
      value: 100,
      totalCount: 200,
      usedCount: 45,
      status: 'active',
      validDays: 365,
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      name: '50元礼品卡',
      value: 50,
      totalCount: 500,
      usedCount: 123,
      status: 'active',
      validDays: 180,
      createdAt: new Date(Date.now() - 86400000).toISOString()
    }
  ]);

  const [referralPrograms, setReferralPrograms] = useState<ReferralProgram[]>([
    {
      id: '1',
      name: '推荐好友送积分',
      referrerReward: 100,
      refereeReward: 50,
      status: 'active',
      totalReferrals: 456,
      successfulReferrals: 234,
      createdAt: new Date().toISOString()
    }
  ]);

  const [flashSales, setFlashSales] = useState<FlashSale[]>([
    {
      id: '1',
      name: 'iPhone限时抢购',
      productId: 'p1',
      productName: 'iPhone 15 Pro',
      originalPrice: 8999,
      salePrice: 7999,
      stock: 50,
      soldCount: 23,
      status: 'active',
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + 86400000).toISOString(),
      createdAt: new Date().toISOString()
    }
  ]);

  // 加载营销数据
  const loadMarketingData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      // 这里会调用真实的API获取营销数据
    } catch (error) {
      console.error("Failed to load marketing data:", error);
      toast({
        title: "加载失败",
        description: "无法加载营销数据，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 优惠券操作
  const handleCouponAction = (couponId: string, action: 'activate' | 'deactivate' | 'delete') => {
    if (action === 'delete') {
      setCoupons(prev => prev.filter(c => c.id !== couponId));
    } else {
      setCoupons(prev => prev.map(coupon => 
        coupon.id === couponId 
          ? { ...coupon, status: action === 'activate' ? 'active' : 'inactive' }
          : coupon
      ));
    }
    
    const actionText = {
      activate: '激活',
      deactivate: '停用',
      delete: '删除'
    };
    
    toast({
      title: "操作成功",
      description: `优惠券${actionText[action]}成功`,
    });
  };

  // 渲染营销概览
  const renderOverview = () => (
    <div className="space-y-6">
      {/* 营销指标 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">优惠券</p>
                <p className="text-3xl font-bold text-blue-700">{coupons.length}</p>
                <p className="text-xs text-slate-500 mt-1">活跃: {coupons.filter(c => c.status === 'active').length}</p>
              </div>
              <Percent className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">礼品卡</p>
                <p className="text-3xl font-bold text-green-700">{giftCards.length}</p>
                <p className="text-xs text-slate-500 mt-1">已使用: {giftCards.reduce((sum, g) => sum + g.usedCount, 0)}</p>
              </div>
              <Gift className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">推荐奖励</p>
                <p className="text-3xl font-bold text-purple-700">{referralPrograms.reduce((sum, r) => sum + r.totalReferrals, 0)}</p>
                <p className="text-xs text-slate-500 mt-1">成功: {referralPrograms.reduce((sum, r) => sum + r.successfulReferrals, 0)}</p>
              </div>
              <Users className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium">限时抢购</p>
                <p className="text-3xl font-bold text-orange-700">{flashSales.length}</p>
                <p className="text-xs text-slate-500 mt-1">进行中: {flashSales.filter(f => f.status === 'active').length}</p>
              </div>
              <Zap className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 营销效果分析 */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">优惠券使用情况</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {coupons.slice(0, 3).map((coupon) => (
                <div key={coupon.id} className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{coupon.name}</p>
                    <p className="text-xs text-slate-500">使用率: {((coupon.usedCount / coupon.totalCount) * 100).toFixed(1)}%</p>
                  </div>
                  <div className="w-20 h-2 bg-slate-200 rounded-full">
                    <div 
                      className="h-2 bg-blue-500 rounded-full"
                      style={{ width: `${(coupon.usedCount / coupon.totalCount) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium ml-2">{coupon.usedCount}/{coupon.totalCount}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">推荐转化效果</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {referralPrograms.map((program) => (
                <div key={program.id} className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">{program.name}</span>
                    <Badge variant={program.status === 'active' ? 'default' : 'secondary'}>
                      {program.status === 'active' ? '进行中' : '已停止'}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-600">总推荐数:</span>
                      <span className="font-medium ml-2">{program.totalReferrals}</span>
                    </div>
                    <div>
                      <span className="text-slate-600">成功转化:</span>
                      <span className="font-medium ml-2">{program.successfulReferrals}</span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500">
                    转化率: {((program.successfulReferrals / program.totalReferrals) * 100).toFixed(1)}%
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // 渲染优惠券管理
  const renderCouponManagement = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">优惠券管理</h3>
          <p className="text-sm text-slate-600">创建和管理优惠券活动</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          创建优惠券
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-left p-3 font-medium text-slate-600">优惠券名称</th>
              <th className="text-left p-3 font-medium text-slate-600">优惠码</th>
              <th className="text-left p-3 font-medium text-slate-600">类型</th>
              <th className="text-left p-3 font-medium text-slate-600">优惠值</th>
              <th className="text-left p-3 font-medium text-slate-600">使用情况</th>
              <th className="text-left p-3 font-medium text-slate-600">有效期</th>
              <th className="text-left p-3 font-medium text-slate-600">状态</th>
              <th className="text-left p-3 font-medium text-slate-600">操作</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((coupon) => (
              <tr key={coupon.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="p-3">
                  <span className="font-medium">{coupon.name}</span>
                </td>
                <td className="p-3">
                  <code className="px-2 py-1 bg-slate-100 rounded text-sm">{coupon.code}</code>
                </td>
                <td className="p-3">
                  <Badge variant="outline">
                    {coupon.type === 'fixed' ? '固定金额' : '百分比'}
                  </Badge>
                </td>
                <td className="p-3">
                  <span className="font-medium">
                    {coupon.type === 'fixed' ? `¥${coupon.value}` : `${coupon.value}%`}
                  </span>
                  {coupon.maxDiscount && (
                    <p className="text-xs text-slate-500">最高¥{coupon.maxDiscount}</p>
                  )}
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{coupon.usedCount}/{coupon.totalCount}</span>
                    <div className="w-16 h-2 bg-slate-200 rounded-full">
                      <div 
                        className="h-2 bg-blue-500 rounded-full"
                        style={{ width: `${(coupon.usedCount / coupon.totalCount) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </td>
                <td className="p-3">
                  <div className="text-sm">
                    <p>{coupon.startDate}</p>
                    <p className="text-slate-500">至 {coupon.endDate}</p>
                  </div>
                </td>
                <td className="p-3">
                  <Badge variant={coupon.status === 'active' ? 'default' : 'secondary'}>
                    {coupon.status === 'active' ? '生效中' : 
                     coupon.status === 'inactive' ? '已停用' : '已过期'}
                  </Badge>
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-1">
                    <Button size="sm" variant="ghost">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Edit className="h-4 w-4" />
                    </Button>
                    {coupon.status === 'active' ? (
                      <Button 
                        size="sm" 
                        variant="ghost"
                        className="text-orange-600"
                        onClick={() => handleCouponAction(coupon.id, 'deactivate')}
                      >
                        停用
                      </Button>
                    ) : (
                      <Button 
                        size="sm" 
                        variant="ghost"
                        className="text-green-600"
                        onClick={() => handleCouponAction(coupon.id, 'activate')}
                      >
                        激活
                      </Button>
                    )}
                    <Button 
                      size="sm" 
                      variant="ghost"
                      className="text-red-600"
                      onClick={() => handleCouponAction(coupon.id, 'delete')}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // 渲染限时抢购
  const renderFlashSale = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">限时抢购</h3>
          <p className="text-sm text-slate-600">管理限时抢购活动</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          创建抢购
        </Button>
      </div>

      <div className="grid gap-4">
        {flashSales.map((sale) => (
          <Card key={sale.id} className={`border-l-4 ${
            sale.status === 'active' ? 'border-l-green-500' :
            sale.status === 'upcoming' ? 'border-l-blue-500' : 'border-l-slate-500'
          }`}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-medium text-lg">{sale.name}</h4>
                    <Badge variant={
                      sale.status === 'active' ? 'default' :
                      sale.status === 'upcoming' ? 'secondary' : 'outline'
                    }>
                      {sale.status === 'active' ? '进行中' :
                       sale.status === 'upcoming' ? '即将开始' : '已结束'}
                    </Badge>
                  </div>
                  
                  <div className="grid md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-slate-600">商品</p>
                      <p className="font-medium">{sale.productName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">价格</p>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-red-600">¥{sale.salePrice}</span>
                        <span className="text-sm text-slate-500 line-through">¥{sale.originalPrice}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">库存</p>
                      <p className="font-medium">{sale.stock - sale.soldCount} / {sale.stock}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">已售</p>
                      <p className="font-medium text-green-600">{sale.soldCount}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    <span>开始: {new Date(sale.startTime).toLocaleString()}</span>
                    <span>结束: {new Date(sale.endTime).toLocaleString()}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="outline">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="outline" className="text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  useEffect(() => {
    loadMarketingData();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载营销数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 操作栏 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => loadMarketingData()} disabled={loading} className="gap-2">
                <TrendingUp className="h-4 w-4" />
                刷新数据
              </Button>
              <Button variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                导出报告
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="搜索营销活动..." 
                  className="pl-10 pr-4 py-2 border rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 标签页导航 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            营销推广管理
          </CardTitle>
          <CardDescription>管理优惠券、礼品卡、推荐奖励和限时抢购活动</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex border-b border-slate-200 mb-6">
            {[
              { key: 'overview', label: '营销概览', icon: TrendingUp },
              { key: 'coupons', label: '优惠券', icon: Percent },
              { key: 'giftcards', label: '礼品卡', icon: Gift },
              { key: 'referral', label: '推荐奖励', icon: Users },
              { key: 'flashsale', label: '限时抢购', icon: Zap }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as any)}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'coupons' && renderCouponManagement()}
          {activeTab === 'giftcards' && (
            <div className="text-center py-12">
              <Gift className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-500">礼品卡管理功能开发中...</p>
            </div>
          )}
          {activeTab === 'referral' && (
            <div className="text-center py-12">
              <Users className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-500">推荐奖励功能开发中...</p>
            </div>
          )}
          {activeTab === 'flashsale' && renderFlashSale()}
        </CardContent>
      </Card>
    </div>
  );
}
