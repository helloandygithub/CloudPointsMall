import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  BarChart3,
  TrendingUp,
  Users,
  Coins,
  ShoppingCart,
  Download,
  Calendar,
  Filter,
  RefreshCw
} from "lucide-react";

interface AnalyticsData {
  userAnalytics: {
    totalUsers: number;
    newUsers: number;
    activeUsers: number;
    retentionRate: number;
    userGrowthRate: number;
  };
  revenueAnalytics: {
    totalRevenue: number;
    pointsCost: number;
    profit: number;
    avgOrderValue: number;
    revenueGrowthRate: number;
  };
  activityAnalytics: {
    totalActivities: number;
    activeActivities: number;
    participantCount: number;
    conversionRate: number;
    avgParticipation: number;
  };
  productAnalytics: {
    totalProducts: number;
    soldProducts: number;
    topSellingProduct: string;
    inventoryTurnover: number;
    avgRating: number;
  };
}

export function BusinessAnalysisManagement() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'revenue' | 'activities' | 'products'>('overview');
  const [dateRange, setDateRange] = useState('30d');
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    userAnalytics: {
      totalUsers: 15420,
      newUsers: 1250,
      activeUsers: 8960,
      retentionRate: 68.5,
      userGrowthRate: 12.3
    },
    revenueAnalytics: {
      totalRevenue: 2580000,
      pointsCost: 890000,
      profit: 1690000,
      avgOrderValue: 167.5,
      revenueGrowthRate: 18.7
    },
    activityAnalytics: {
      totalActivities: 25,
      activeActivities: 18,
      participantCount: 12450,
      conversionRate: 24.8,
      avgParticipation: 692
    },
    productAnalytics: {
      totalProducts: 156,
      soldProducts: 89,
      topSellingProduct: 'iPhone 15 Pro',
      inventoryTurnover: 4.2,
      avgRating: 4.6
    }
  });

  // 模拟数据加载
  const loadAnalyticsData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      // 这里会调用真实的API获取分析数据
    } catch (error) {
      console.error("Failed to load analytics:", error);
      toast({
        title: "加载失败",
        description: "无法加载分析数据，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 导出报表
  const exportReport = (type: string) => {
    toast({
      title: "导出成功",
      description: `${type}报表已开始导出，请稍后下载`,
    });
  };

  // 渲染概览页面
  const renderOverview = () => (
    <div className="space-y-6">
      {/* 关键指标 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">总用户数</p>
                <p className="text-3xl font-bold text-blue-700">{analyticsData.userAnalytics.totalUsers.toLocaleString()}</p>
                <p className="text-xs text-green-600 mt-1">↗ +{analyticsData.userAnalytics.userGrowthRate}%</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">总收入</p>
                <p className="text-3xl font-bold text-green-700">¥{(analyticsData.revenueAnalytics.totalRevenue / 10000).toFixed(1)}万</p>
                <p className="text-xs text-green-600 mt-1">↗ +{analyticsData.revenueAnalytics.revenueGrowthRate}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">活动参与</p>
                <p className="text-3xl font-bold text-purple-700">{analyticsData.activityAnalytics.participantCount.toLocaleString()}</p>
                <p className="text-xs text-purple-600 mt-1">转化率 {analyticsData.activityAnalytics.conversionRate}%</p>
              </div>
              <BarChart3 className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-amber-600 font-medium">商品销量</p>
                <p className="text-3xl font-bold text-amber-700">{analyticsData.productAnalytics.soldProducts}</p>
                <p className="text-xs text-amber-600 mt-1">库存周转 {analyticsData.productAnalytics.inventoryTurnover}次</p>
              </div>
              <ShoppingCart className="h-8 w-8 text-amber-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 趋势图表区域 */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">用户增长趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center bg-slate-50 rounded-lg">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-500">用户增长趋势图</p>
                <p className="text-xs text-slate-400">近30天新增用户: {analyticsData.userAnalytics.newUsers}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">收入分析</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center bg-slate-50 rounded-lg">
              <div className="text-center">
                <TrendingUp className="h-12 w-12 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-500">收入趋势图</p>
                <p className="text-xs text-slate-400">利润率: {((analyticsData.revenueAnalytics.profit / analyticsData.revenueAnalytics.totalRevenue) * 100).toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // 渲染用户分析
  const renderUserAnalysis = () => (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">用户概况</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-slate-600">总用户数</span>
              <span className="font-medium">{analyticsData.userAnalytics.totalUsers.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">新增用户</span>
              <span className="font-medium text-green-600">+{analyticsData.userAnalytics.newUsers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">活跃用户</span>
              <span className="font-medium">{analyticsData.userAnalytics.activeUsers.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">留存率</span>
              <span className="font-medium">{analyticsData.userAnalytics.retentionRate}%</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">用户活跃度</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48 flex items-center justify-center bg-slate-50 rounded-lg">
              <div className="text-center">
                <Users className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-500">活跃度分析图</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">用户来源</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">直接访问</span>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-2 bg-slate-200 rounded-full">
                    <div className="w-10 h-2 bg-blue-500 rounded-full"></div>
                  </div>
                  <span className="text-xs">62%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">搜索引擎</span>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-2 bg-slate-200 rounded-full">
                    <div className="w-6 h-2 bg-green-500 rounded-full"></div>
                  </div>
                  <span className="text-xs">28%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">推荐链接</span>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-2 bg-slate-200 rounded-full">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  </div>
                  <span className="text-xs">10%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // 渲染收入分析
  const renderRevenueAnalysis = () => (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">收入构成</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-slate-600">总收入</span>
                <span className="font-medium">¥{analyticsData.revenueAnalytics.totalRevenue.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">积分成本</span>
                <span className="font-medium text-red-600">-¥{analyticsData.revenueAnalytics.pointsCost.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="text-slate-600 font-medium">净利润</span>
                <span className="font-bold text-green-600">¥{analyticsData.revenueAnalytics.profit.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">平均订单价值</span>
                <span className="font-medium">¥{analyticsData.revenueAnalytics.avgOrderValue}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">收入趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48 flex items-center justify-center bg-slate-50 rounded-lg">
              <div className="text-center">
                <TrendingUp className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-500">收入趋势分析</p>
                <p className="text-xs text-green-600">增长率: +{analyticsData.revenueAnalytics.revenueGrowthRate}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  useEffect(() => {
    loadAnalyticsData();
  }, [dateRange]);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载分析数据中...</p>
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
              <Button onClick={() => loadAnalyticsData()} disabled={loading} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                刷新数据
              </Button>
              <Button variant="outline" onClick={() => exportReport('综合')} className="gap-2">
                <Download className="h-4 w-4" />
                导出报表
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-500" />
                <select 
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="7d">近7天</option>
                  <option value="30d">近30天</option>
                  <option value="90d">近90天</option>
                  <option value="1y">近1年</option>
                </select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 标签页导航 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            业务分析报表
          </CardTitle>
          <CardDescription>查看用户、收入、活动和商品的详细分析数据</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex border-b border-slate-200 mb-6">
            {[
              { key: 'overview', label: '数据概览', icon: BarChart3 },
              { key: 'users', label: '用户分析', icon: Users },
              { key: 'revenue', label: '收入分析', icon: TrendingUp },
              { key: 'activities', label: '活动分析', icon: Coins },
              { key: 'products', label: '商品分析', icon: ShoppingCart }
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
          {activeTab === 'users' && renderUserAnalysis()}
          {activeTab === 'revenue' && renderRevenueAnalysis()}
          {activeTab === 'activities' && (
            <div className="text-center py-12">
              <Coins className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-500">活动分析功能开发中...</p>
            </div>
          )}
          {activeTab === 'products' && (
            <div className="text-center py-12">
              <ShoppingCart className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-500">商品分析功能开发中...</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
