import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { UserManagement } from "@/components/admin/UserManagement";
import { PointsOrderManagement } from "@/components/admin/PointsOrderManagement";
import { ExchangeOrderManagement } from "@/components/admin/ExchangeOrderManagement";
import { SubsidyActivityManagementNew } from "@/components/admin/SubsidyActivityManagementNew";
import { ProductManagement } from "@/components/admin/ProductManagement";
import { CustomerServiceManagement } from "@/components/admin/CustomerServiceManagement";
import { DeliveryManagement } from "@/components/admin/DeliveryManagement";
import { TicketManagement } from "@/components/admin/TicketManagement";
import { HomepageManagement } from "@/components/admin/HomepageManagement";
import { RolePermissionManagement } from "@/components/admin/RolePermissionManagement";
import { SystemConfigManagement } from "@/components/admin/SystemConfigManagement";
import { BusinessAnalysisManagement } from "@/components/admin/BusinessAnalysisManagement";
import { FinanceManagement } from "@/components/admin/FinanceManagement";
import { RiskControlManagement } from "@/components/admin/RiskControlManagement";
import { MarketingManagement } from "@/components/admin/MarketingManagement";
import { InventoryManagement } from "@/components/admin/InventoryManagement";
import { PointsActivityManagement } from "@/components/admin/PointsActivityManagement";
import { SupplierManagement } from "@/components/admin/SupplierManagement";
import { ReturnExchangeManagement } from "@/components/admin/ReturnExchangeManagement";
import { SubsidyOrderManagement } from "@/components/admin/SubsidyOrderManagement";
import { CloudSubsidyManagement } from "@/components/admin/CloudSubsidyManagement";
import CloudSubsidyApplicationManagement from "@/components/admin/CloudSubsidyApplicationManagement";
import { BillSharingManagement } from "@/components/admin/BillSharingManagement";
import ShareOrderManagement from "@/components/admin/ShareOrderManagement";
import { SystemMonitoringManagement } from "@/components/admin/SystemMonitoringManagement";
import { PageEditorManagement } from "@/components/admin/PageEditorManagement";
import { AnnouncementManagement } from "@/components/admin/AnnouncementManagement";
import { LogManagement } from "@/components/admin/LogManagement";
import {
  BarChart3,
  Users,
  Activity,
  ShoppingCart,
  MessageCircle,
  Settings,
  Shield,
  FileText,
  TrendingUp,
  DollarSign,
  Package,
  Headphones,
  Eye,
  AlertTriangle,
  CheckCircle,
  Clock,
  Menu,
  X
} from "lucide-react";

// 管理后台主页面 - 重新架构
export default function AdminDashboardNew() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // 状态管理
  const [activeModule, setActiveModule] = useState<string>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [adminRole, setAdminRole] = useState<'super' | 'operator'>('super');
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // 权限检查
  const hasPermission = (module: string) => {
    const permissions = {
      super: ['dashboard', 'user_management', 'activity_management', 'subsidy_management', 'mall_management', 
              'content_management', 'customer_service', 'order_management', 'delivery_management', 
              'ticket_management', 'system_management', 'risk_management', 'finance_management'],
      operator: ['dashboard', 'activity_management', 'subsidy_management', 'customer_service', 
                'order_management', 'delivery_management', 'ticket_management']
    };
    return permissions[adminRole].includes(module);
  };

  // 菜单配置
  const menuConfig = [
    {
      id: 'dashboard',
      title: '数据看板',
      icon: BarChart3,
      children: [
        { id: 'overview', title: '实时概览', permission: 'dashboard' },
        { id: 'business_analysis', title: '业务分析', permission: 'dashboard' },
        { id: 'finance_report', title: '财务报表', permission: 'finance_management' },
        { id: 'user_analysis', title: '用户分析', permission: 'dashboard' }
      ]
    },
    {
      id: 'user_operation',
      title: '用户运营',
      icon: Users,
      children: [
        { id: 'user_management', title: '用户管理', permission: 'user_management' },
        { id: 'user_segmentation', title: '用户分群', permission: 'user_management' },
        { id: 'behavior_analysis', title: '行为分析', permission: 'user_management' },
        { id: 'identity_verification', title: '实名认证', permission: 'user_management' }
      ]
    },
    {
      id: 'activity_operation',
      title: '活动运营',
      icon: Activity,
      children: [
        { id: 'points_activities', title: '积分活动管理', permission: 'activity_management' },
        { id: 'subsidy_activities', title: '补贴活动管理', permission: 'subsidy_management' },
        { id: 'cloud_subsidy', title: '国补上云管理', permission: 'activity_management' },
        { id: 'bill_sharing', title: '晒单领积分管理', permission: 'activity_management' },
        { id: 'marketing_promotion', title: '营销推广', permission: 'activity_management' },
        { id: 'effect_analysis', title: '效果分析', permission: 'activity_management' }
      ]
    },
    {
      id: 'mall_operation',
      title: '商城运营',
      icon: ShoppingCart,
      children: [
        { id: 'product_management', title: '商品管理', permission: 'mall_management' },
        { id: 'inventory_management', title: '库存管理', permission: 'mall_management' },
        { id: 'supplier_management', title: '供应商管理', permission: 'mall_management' },
        { id: 'procurement_management', title: '采购管理', permission: 'mall_management' }
      ]
    },
    {
      id: 'order_management',
      title: '订单管理',
      icon: Package,
      children: [
        { id: 'cloud_subsidy_orders', title: '国补上云申请', permission: 'order_management' },
        { id: 'bill_sharing_orders', title: '晒单领积分申请', permission: 'order_management' },
        { id: 'exchange_orders', title: '商品兑换订单', permission: 'order_management' },
        { id: 'delivery_management', title: '交付管理', permission: 'delivery_management' },
        { id: 'return_management', title: '退换货管理', permission: 'order_management' }
      ]
    },
    {
      id: 'customer_service',
      title: '客户服务',
      icon: Headphones,
      children: [
        { id: 'online_service', title: '在线客服', permission: 'customer_service' },
        { id: 'ticket_management', title: '工单管理', permission: 'ticket_management' },
        { id: 'knowledge_base', title: '知识库管理', permission: 'customer_service' },
        { id: 'service_quality', title: '服务质量', permission: 'customer_service' }
      ]
    },
    {
      id: 'content_management',
      title: '内容管理',
      icon: FileText,
      children: [
        { id: 'homepage_management', title: '首页管理', permission: 'content_management' },
        { id: 'page_editor', title: '页面编辑', permission: 'content_management' },
        { id: 'announcement_management', title: '公告管理', permission: 'content_management' },
        { id: 'help_docs', title: '帮助文档', permission: 'content_management' }
      ]
    },
    {
      id: 'risk_compliance',
      title: '风控合规',
      icon: Shield,
      children: [
        { id: 'risk_monitoring', title: '风险监控', permission: 'risk_management' },
        { id: 'anti_fraud', title: '反作弊', permission: 'risk_management' },
        { id: 'audit_log', title: '审计日志', permission: 'risk_management' },
        { id: 'compliance_management', title: '合规管理', permission: 'risk_management' }
      ]
    },
    {
      id: 'system_management',
      title: '系统管理',
      icon: Settings,
      children: [
        { id: 'role_permission', title: '角色权限', permission: 'system_management' },
        { id: 'system_config', title: '系统配置', permission: 'system_management' },
        { id: 'monitoring_alert', title: '监控告警', permission: 'system_management' },
        { id: 'log_management', title: '日志管理', permission: 'system_management' }
      ]
    }
  ];

  // 加载仪表盘数据
  const loadDashboardStats = async () => {
    try {
      // 模拟数据 - 后续替换为真实API
      const mockStats = {
        todayStats: {
          newUsers: 156,
          activeUsers: 2341,
          pointsIssued: 45600,
          ordersCount: 89,
          revenue: 125600
        },
        trendStats: {
          userGrowth: 12.5,
          pointsGrowth: 8.3,
          orderGrowth: 15.2,
          revenueGrowth: 22.1
        },
        quickStats: {
          pendingOrders: 23,
          pendingTickets: 7,
          lowStockProducts: 12,
          systemAlerts: 3
        }
      };
      setDashboardStats(mockStats);
    } catch (error) {
      console.error("Failed to load dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardStats();
  }, []);

  // 渲染侧边栏
  const renderSidebar = () => (
    <div className={`fixed left-0 top-0 h-full bg-slate-900 text-white transition-all duration-300 z-50 ${
      sidebarCollapsed ? 'w-16' : 'w-64'
    }`}>
      {/* 头部 */}
      <div className="p-4 border-b border-slate-700">
        <div className="flex items-center justify-between">
          {!sidebarCollapsed && (
            <div>
              <h1 className="text-lg font-bold">CloudPointsMall</h1>
              <p className="text-xs text-slate-400">管理后台</p>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="text-white hover:bg-slate-700"
          >
            {sidebarCollapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* 菜单 */}
      <div className="p-2 space-y-1 overflow-y-auto h-full pb-20">
        {menuConfig.map((menu) => (
          <div key={menu.id}>
            <div className="px-3 py-2 text-xs font-medium text-slate-400 uppercase tracking-wider">
              {!sidebarCollapsed && menu.title}
            </div>
            {menu.children.map((item) => (
              hasPermission(item.permission) && (
                <Button
                  key={item.id}
                  variant={activeModule === item.id ? 'secondary' : 'ghost'}
                  className={`w-full justify-start gap-3 text-white hover:bg-slate-700 ${
                    sidebarCollapsed ? 'px-2' : 'px-3'
                  }`}
                  onClick={() => setActiveModule(item.id)}
                >
                  <menu.icon className="h-4 w-4 flex-shrink-0" />
                  {!sidebarCollapsed && <span className="truncate">{item.title}</span>}
                </Button>
              )
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  // 渲染主要内容区域
  const renderMainContent = () => {
    if (activeModule === 'overview') {
      return renderDashboardOverview();
    }
    
    if (activeModule === 'user_management') {
      return <UserManagement />;
    }
    
    if (activeModule === 'bill_sharing_orders') {
      return <ShareOrderManagement />;
    }
    
    if (activeModule === 'cloud_subsidy_orders') {
      return <CloudSubsidyApplicationManagement />;
    }
    
    if (activeModule === 'exchange_orders') {
      return <ExchangeOrderManagement />;
    }
    
    if (activeModule === 'subsidy_activities') {
      return <SubsidyActivityManagementNew />;
    }
    
    if (activeModule === 'cloud_subsidy') {
      return <CloudSubsidyManagement />;
    }
    
    if (activeModule === 'bill_sharing') {
      return <BillSharingManagement />;
    }
    
    if (activeModule === 'product_management') {
      return <ProductManagement />;
    }
    
    if (activeModule === 'online_service') {
      return <CustomerServiceManagement />;
    }
    
    if (activeModule === 'delivery_management') {
      return <DeliveryManagement />;
    }
    
    if (activeModule === 'ticket_management') {
      return <TicketManagement />;
    }
    
    if (activeModule === 'homepage_management') {
      return <HomepageManagement />;
    }
    
    if (activeModule === 'role_permission') {
      return <RolePermissionManagement />;
    }
    
    if (activeModule === 'system_config') {
      return <SystemConfigManagement />;
    }
    
    if (activeModule === 'business_analysis') {
      return <BusinessAnalysisManagement />;
    }
    
    if (activeModule === 'finance_report') {
      return <FinanceManagement />;
    }
    
    if (activeModule === 'user_analysis') {
      return <BusinessAnalysisManagement />;
    }
    
    if (activeModule === 'finance_management') {
      return <FinanceManagement />;
    }
    
    if (activeModule === 'risk_monitoring') {
      return <RiskControlManagement />;
    }
    
    if (activeModule === 'marketing_promotion') {
      return <MarketingManagement />;
    }
    
    if (activeModule === 'inventory_management') {
      return <InventoryManagement />;
    }
    
    if (activeModule === 'points_activities') {
      return <PointsActivityManagement />;
    }
    
    if (activeModule === 'supplier_management') {
      return <SupplierManagement />;
    }
    
    if (activeModule === 'return_management') {
      return <ReturnExchangeManagement />;
    }
    
    if (activeModule === 'monitoring_alert') {
      return <SystemMonitoringManagement />;
    }
    
    // 添加更多模块映射
    if (activeModule === 'procurement_management') {
      return (
        <div className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>采购管理</CardTitle>
              <CardDescription>采购管理功能正在开发中...</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">该功能将在后续版本中提供，敬请期待。</p>
            </CardContent>
          </Card>
        </div>
      );
    }
    
    if (activeModule === 'knowledge_base') {
      return (
        <div className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>知识库管理</CardTitle>
              <CardDescription>知识库管理功能正在开发中...</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">该功能将在后续版本中提供，敬请期待。</p>
            </CardContent>
          </Card>
        </div>
      );
    }
    
    if (activeModule === 'service_quality') {
      return (
        <div className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>服务质量</CardTitle>
              <CardDescription>服务质量功能正在开发中...</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">该功能将在后续版本中提供，敬请期待。</p>
            </CardContent>
          </Card>
        </div>
      );
    }
    
    if (activeModule === 'page_editor') {
      return <PageEditorManagement />;
    }
    
    if (activeModule === 'announcement_management') {
      return <AnnouncementManagement />;
    }
    
    if (activeModule === 'help_docs') {
      return (
        <div className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>帮助文档</CardTitle>
              <CardDescription>帮助文档功能正在开发中...</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">该功能将在后续版本中提供，敬请期待。</p>
            </CardContent>
          </Card>
        </div>
      );
    }
    
    if (activeModule === 'anti_fraud') {
      return (
        <div className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>反作弊</CardTitle>
              <CardDescription>反作弊功能正在开发中...</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">该功能将在后续版本中提供，敬请期待。</p>
            </CardContent>
          </Card>
        </div>
      );
    }
    
    if (activeModule === 'audit_log') {
      return (
        <div className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>审计日志</CardTitle>
              <CardDescription>审计日志功能正在开发中...</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">该功能将在后续版本中提供，敬请期待。</p>
            </CardContent>
          </Card>
        </div>
      );
    }
    
    if (activeModule === 'compliance_management') {
      return (
        <div className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>合规管理</CardTitle>
              <CardDescription>合规管理功能正在开发中...</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">该功能将在后续版本中提供，敬请期待。</p>
            </CardContent>
          </Card>
        </div>
      );
    }
    
    if (activeModule === 'log_management') {
      return <LogManagement />;
    }
    
    if (activeModule === 'effect_analysis') {
      return (
        <div className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>效果分析</CardTitle>
              <CardDescription>效果分析功能正在开发中...</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">该功能将在后续版本中提供，敬请期待。</p>
            </CardContent>
          </Card>
        </div>
      );
    }
    
    if (activeModule === 'user_segmentation') {
      return (
        <div className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>用户分群</CardTitle>
              <CardDescription>用户分群功能正在开发中...</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">该功能将在后续版本中提供，敬请期待。</p>
            </CardContent>
          </Card>
        </div>
      );
    }
    
    if (activeModule === 'behavior_analysis') {
      return (
        <div className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>行为分析</CardTitle>
              <CardDescription>行为分析功能正在开发中...</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">该功能将在后续版本中提供，敬请期待。</p>
            </CardContent>
          </Card>
        </div>
      );
    }
    
    if (activeModule === 'identity_verification') {
      return (
        <div className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>实名认证</CardTitle>
              <CardDescription>实名认证功能正在开发中...</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">该功能将在后续版本中提供，敬请期待。</p>
            </CardContent>
          </Card>
        </div>
      );
    }
    
    return (
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>功能开发中</CardTitle>
            <CardDescription>
              {menuConfig.find(m => m.children.some(c => c.id === activeModule))?.children.find(c => c.id === activeModule)?.title} 功能正在开发中...
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600">该功能将在后续版本中提供，敬请期待。</p>
          </CardContent>
        </Card>
      </div>
    );
  };

  // 渲染仪表盘概览
  const renderDashboardOverview = () => (
    <div className="p-6 space-y-6">
      {/* 今日数据 */}
      <div>
        <h2 className="text-2xl font-bold mb-4">实时概览</h2>
        <div className="grid md:grid-cols-5 gap-6">
          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">今日新增用户</p>
                  <p className="text-3xl font-bold text-blue-700">{dashboardStats?.todayStats.newUsers || 0}</p>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    +{dashboardStats?.trendStats.userGrowth || 0}%
                  </p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Users className="h-8 w-8 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">今日活跃用户</p>
                  <p className="text-3xl font-bold text-green-700">{dashboardStats?.todayStats.activeUsers || 0}</p>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    +{dashboardStats?.trendStats.userGrowth || 0}%
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <Eye className="h-8 w-8 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-amber-600 font-medium">今日发放积分</p>
                  <p className="text-3xl font-bold text-amber-700">{dashboardStats?.todayStats.pointsIssued || 0}</p>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    +{dashboardStats?.trendStats.pointsGrowth || 0}%
                  </p>
                </div>
                <div className="p-3 bg-amber-100 rounded-full">
                  <Activity className="h-8 w-8 text-amber-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600 font-medium">今日订单数</p>
                  <p className="text-3xl font-bold text-purple-700">{dashboardStats?.todayStats.ordersCount || 0}</p>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    +{dashboardStats?.trendStats.orderGrowth || 0}%
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Package className="h-8 w-8 text-purple-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-rose-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-rose-600 font-medium">今日营收</p>
                  <p className="text-3xl font-bold text-rose-700">¥{dashboardStats?.todayStats.revenue || 0}</p>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    +{dashboardStats?.trendStats.revenueGrowth || 0}%
                  </p>
                </div>
                <div className="p-3 bg-rose-100 rounded-full">
                  <DollarSign className="h-8 w-8 text-rose-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 待处理事项 */}
      <div>
        <h3 className="text-lg font-semibold mb-4">待处理事项</h3>
        <div className="grid md:grid-cols-4 gap-4">
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveModule('cloud_subsidy_orders')}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">国补上云申请</p>
                  <p className="text-2xl font-bold text-orange-600">{dashboardStats?.quickStats.pendingOrders || 0}</p>
                </div>
                <Clock className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveModule('ticket_management')}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">待处理工单</p>
                  <p className="text-2xl font-bold text-red-600">{dashboardStats?.quickStats.pendingTickets || 0}</p>
                </div>
                <MessageCircle className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveModule('inventory_management')}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">库存预警</p>
                  <p className="text-2xl font-bold text-yellow-600">{dashboardStats?.quickStats.lowStockProducts || 0}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveModule('monitoring_alert')}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">系统告警</p>
                  <p className="text-2xl font-bold text-purple-600">{dashboardStats?.quickStats.systemAlerts || 0}</p>
                </div>
                <Shield className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* 侧边栏 */}
      {renderSidebar()}
      
      {/* 主内容区 */}
      <div className={`transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-64'}`}>
        {/* 顶部栏 */}
        <div className="bg-white border-b border-slate-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-slate-900">
                {menuConfig.find(m => m.children.some(c => c.id === activeModule))?.children.find(c => c.id === activeModule)?.title || '数据看板'}
              </h1>
              <p className="text-sm text-slate-500">
                {menuConfig.find(m => m.children.some(c => c.id === activeModule))?.title || '实时概览'}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline">
                {adminRole === 'super' ? '超级管理员' : '运营人员'}
              </Badge>
              <Button variant="outline" size="sm" onClick={() => setLocation('/admin-orders')}>
                返回旧版
              </Button>
            </div>
          </div>
        </div>

        {/* 主要内容 */}
        <main className="min-h-screen">
          {renderMainContent()}
        </main>
      </div>
    </div>
  );
}
