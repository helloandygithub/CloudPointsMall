import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calculator,
  FileText,
  Download,
  Calendar,
  PieChart,
  BarChart3,
  AlertCircle
} from "lucide-react";

interface FinanceData {
  costAccounting: {
    totalCost: number;
    pointsCost: number;
    operatingCost: number;
    marketingCost: number;
    costGrowthRate: number;
  };
  revenueReport: {
    totalRevenue: number;
    productRevenue: number;
    serviceRevenue: number;
    otherRevenue: number;
    revenueGrowthRate: number;
  };
  profitAnalysis: {
    grossProfit: number;
    netProfit: number;
    grossMargin: number;
    netMargin: number;
    profitGrowthRate: number;
  };
  budgetManagement: {
    totalBudget: number;
    usedBudget: number;
    remainingBudget: number;
    budgetUtilization: number;
    monthlyBudget: number;
  };
}

interface Transaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
}

export function FinanceManagement() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'cost' | 'revenue' | 'budget' | 'transactions'>('overview');
  const [dateRange, setDateRange] = useState('30d');
  const [loading, setLoading] = useState(true);
  const [financeData, setFinanceData] = useState<FinanceData>({
    costAccounting: {
      totalCost: 1250000,
      pointsCost: 680000,
      operatingCost: 320000,
      marketingCost: 250000,
      costGrowthRate: 8.5
    },
    revenueReport: {
      totalRevenue: 2580000,
      productRevenue: 1950000,
      serviceRevenue: 430000,
      otherRevenue: 200000,
      revenueGrowthRate: 15.2
    },
    profitAnalysis: {
      grossProfit: 1330000,
      netProfit: 1180000,
      grossMargin: 51.6,
      netMargin: 45.7,
      profitGrowthRate: 22.3
    },
    budgetManagement: {
      totalBudget: 3000000,
      usedBudget: 1250000,
      remainingBudget: 1750000,
      budgetUtilization: 41.7,
      monthlyBudget: 250000
    }
  });

  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: '1',
      type: 'income',
      category: '商品销售',
      amount: 156800,
      description: '积分商城商品销售收入',
      date: new Date().toISOString(),
      status: 'approved',
      approvedBy: '财务主管'
    },
    {
      id: '2',
      type: 'expense',
      category: '积分发放',
      amount: 89500,
      description: '用户积分奖励发放',
      date: new Date(Date.now() - 86400000).toISOString(),
      status: 'approved',
      approvedBy: '财务主管'
    },
    {
      id: '3',
      type: 'expense',
      category: '运营成本',
      amount: 45600,
      description: '服务器和运维费用',
      date: new Date(Date.now() - 172800000).toISOString(),
      status: 'pending'
    }
  ]);

  // 加载财务数据
  const loadFinanceData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      // 这里会调用真实的API获取财务数据
    } catch (error) {
      console.error("Failed to load finance data:", error);
      toast({
        title: "加载失败",
        description: "无法加载财务数据，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 导出财务报表
  const exportReport = (type: string) => {
    toast({
      title: "导出成功",
      description: `${type}报表已开始导出，请稍后下载`,
    });
  };

  // 审批交易
  const approveTransaction = (transactionId: string, action: 'approve' | 'reject') => {
    setTransactions(prev => prev.map(t => 
      t.id === transactionId 
        ? { ...t, status: action === 'approve' ? 'approved' : 'rejected', approvedBy: '当前用户' }
        : t
    ));
    
    toast({
      title: action === 'approve' ? "审批通过" : "审批驳回",
      description: `交易已${action === 'approve' ? '通过' : '驳回'}审批`,
    });
  };

  // 渲染财务概览
  const renderOverview = () => (
    <div className="space-y-6">
      {/* 核心财务指标 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">总收入</p>
                <p className="text-3xl font-bold text-green-700">¥{(financeData.revenueReport.totalRevenue / 10000).toFixed(1)}万</p>
                <p className="text-xs text-green-600 mt-1">↗ +{financeData.revenueReport.revenueGrowthRate}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 font-medium">总成本</p>
                <p className="text-3xl font-bold text-red-700">¥{(financeData.costAccounting.totalCost / 10000).toFixed(1)}万</p>
                <p className="text-xs text-red-600 mt-1">↗ +{financeData.costAccounting.costGrowthRate}%</p>
              </div>
              <TrendingDown className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">净利润</p>
                <p className="text-3xl font-bold text-blue-700">¥{(financeData.profitAnalysis.netProfit / 10000).toFixed(1)}万</p>
                <p className="text-xs text-blue-600 mt-1">↗ +{financeData.profitAnalysis.profitGrowthRate}%</p>
              </div>
              <DollarSign className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">净利率</p>
                <p className="text-3xl font-bold text-purple-700">{financeData.profitAnalysis.netMargin}%</p>
                <p className="text-xs text-purple-600 mt-1">毛利率 {financeData.profitAnalysis.grossMargin}%</p>
              </div>
              <Calculator className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 财务分析图表 */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">收入构成分析</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center bg-slate-50 rounded-lg">
              <div className="text-center">
                <PieChart className="h-12 w-12 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-500">收入构成饼图</p>
                <div className="text-xs text-slate-400 mt-2 space-y-1">
                  <p>商品收入: ¥{(financeData.revenueReport.productRevenue / 10000).toFixed(1)}万</p>
                  <p>服务收入: ¥{(financeData.revenueReport.serviceRevenue / 10000).toFixed(1)}万</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">成本结构分析</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center bg-slate-50 rounded-lg">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-500">成本结构柱状图</p>
                <div className="text-xs text-slate-400 mt-2 space-y-1">
                  <p>积分成本: ¥{(financeData.costAccounting.pointsCost / 10000).toFixed(1)}万</p>
                  <p>运营成本: ¥{(financeData.costAccounting.operatingCost / 10000).toFixed(1)}万</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // 渲染成本核算
  const renderCostAccounting = () => (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">成本明细</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-slate-600">积分发放成本</span>
              <span className="font-medium">¥{financeData.costAccounting.pointsCost.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600">运营成本</span>
              <span className="font-medium">¥{financeData.costAccounting.operatingCost.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600">营销成本</span>
              <span className="font-medium">¥{financeData.costAccounting.marketingCost.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center border-t pt-2">
              <span className="text-slate-600 font-medium">总成本</span>
              <span className="font-bold text-red-600">¥{financeData.costAccounting.totalCost.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">成本趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48 flex items-center justify-center bg-slate-50 rounded-lg">
              <div className="text-center">
                <TrendingUp className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-500">成本趋势分析</p>
                <p className="text-xs text-red-600">成本增长率: +{financeData.costAccounting.costGrowthRate}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // 渲染预算管理
  const renderBudgetManagement = () => (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">预算概况</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-slate-600">总预算</span>
              <span className="font-medium">¥{financeData.budgetManagement.totalBudget.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">已使用</span>
              <span className="font-medium text-orange-600">¥{financeData.budgetManagement.usedBudget.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">剩余预算</span>
              <span className="font-medium text-green-600">¥{financeData.budgetManagement.remainingBudget.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">使用率</span>
              <span className="font-medium">{financeData.budgetManagement.budgetUtilization}%</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">预算使用率</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>预算使用进度</span>
                <span>{financeData.budgetManagement.budgetUtilization}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-3">
                <div 
                  className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${financeData.budgetManagement.budgetUtilization}%` }}
                ></div>
              </div>
              {financeData.budgetManagement.budgetUtilization > 80 && (
                <div className="flex items-center gap-2 text-amber-600 text-sm">
                  <AlertCircle className="h-4 w-4" />
                  <span>预算使用率较高，请注意控制</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">月度预算</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">¥{(financeData.budgetManagement.monthlyBudget / 10000).toFixed(1)}万</p>
              <p className="text-sm text-slate-600 mt-2">本月预算额度</p>
              <p className="text-xs text-slate-500 mt-1">
                剩余: ¥{((financeData.budgetManagement.monthlyBudget * 0.7) / 10000).toFixed(1)}万
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // 渲染交易记录
  const renderTransactions = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">财务交易记录</h3>
          <p className="text-sm text-slate-600">管理收入支出和审批流程</p>
        </div>
        <Button className="gap-2">
          <FileText className="h-4 w-4" />
          添加交易
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-left p-3 font-medium text-slate-600">类型</th>
              <th className="text-left p-3 font-medium text-slate-600">分类</th>
              <th className="text-left p-3 font-medium text-slate-600">金额</th>
              <th className="text-left p-3 font-medium text-slate-600">描述</th>
              <th className="text-left p-3 font-medium text-slate-600">日期</th>
              <th className="text-left p-3 font-medium text-slate-600">状态</th>
              <th className="text-left p-3 font-medium text-slate-600">操作</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="p-3">
                  <Badge variant={transaction.type === 'income' ? 'default' : 'secondary'}>
                    {transaction.type === 'income' ? '收入' : '支出'}
                  </Badge>
                </td>
                <td className="p-3">
                  <span className="text-sm">{transaction.category}</span>
                </td>
                <td className="p-3">
                  <span className={`font-medium ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {transaction.type === 'income' ? '+' : '-'}¥{transaction.amount.toLocaleString()}
                  </span>
                </td>
                <td className="p-3">
                  <span className="text-sm text-slate-600">{transaction.description}</span>
                </td>
                <td className="p-3">
                  <span className="text-sm">{new Date(transaction.date).toLocaleDateString()}</span>
                </td>
                <td className="p-3">
                  <Badge variant={
                    transaction.status === 'approved' ? 'default' :
                    transaction.status === 'pending' ? 'secondary' : 'destructive'
                  }>
                    {transaction.status === 'approved' ? '已审批' :
                     transaction.status === 'pending' ? '待审批' : '已驳回'}
                  </Badge>
                </td>
                <td className="p-3">
                  {transaction.status === 'pending' && (
                    <div className="flex items-center gap-1">
                      <Button 
                        size="sm" 
                        variant="ghost"
                        className="text-green-600"
                        onClick={() => approveTransaction(transaction.id, 'approve')}
                      >
                        通过
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        className="text-red-600"
                        onClick={() => approveTransaction(transaction.id, 'reject')}
                      >
                        驳回
                      </Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  useEffect(() => {
    loadFinanceData();
  }, [dateRange]);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载财务数据中...</p>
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
              <Button onClick={() => loadFinanceData()} disabled={loading} className="gap-2">
                <Calculator className="h-4 w-4" />
                刷新数据
              </Button>
              <Button variant="outline" onClick={() => exportReport('财务')} className="gap-2">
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
            <DollarSign className="h-5 w-5" />
            财务管理
          </CardTitle>
          <CardDescription>管理成本核算、收支报表、预算管理和财务审批</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex border-b border-slate-200 mb-6">
            {[
              { key: 'overview', label: '财务概览', icon: DollarSign },
              { key: 'cost', label: '成本核算', icon: Calculator },
              { key: 'revenue', label: '收入分析', icon: TrendingUp },
              { key: 'budget', label: '预算管理', icon: PieChart },
              { key: 'transactions', label: '交易记录', icon: FileText }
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
          {activeTab === 'cost' && renderCostAccounting()}
          {activeTab === 'revenue' && (
            <div className="text-center py-12">
              <TrendingUp className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-500">收入分析功能开发中...</p>
            </div>
          )}
          {activeTab === 'budget' && renderBudgetManagement()}
          {activeTab === 'transactions' && renderTransactions()}
        </CardContent>
      </Card>
    </div>
  );
}
