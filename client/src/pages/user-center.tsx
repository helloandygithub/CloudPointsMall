import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  User as UserIcon, 
  Cloud, 
  FileText, 
  ShoppingBag, 
  Truck, 
  Settings, 
  LogOut, 
  Coins,
  Eye,
  Package,
  Bell
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getShareOrderApplicationsAPI } from '@/lib/shareOrderApi';
import { API_ENDPOINTS, apiGet } from '@/lib/api';
import { 
  getUserCloudSubsidyApplicationsAPI,
  CloudSubsidyApplication
} from '@/lib/cloudSubsidyApi';
import { 
  getUserDeliveryOrdersAPI,
  confirmDeliveryAPI,
  type DeliveryOrder
} from '@/lib/deliveryOrdersApi';

interface User {
  userId?: string;
  id?: string;
  user_id?: string;
  mobile: string;
  nickname: string;
  pointBalance: number;
  avatar?: string;
}

export default function UserCenter() {
  const [location, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  // 申请记录状态
  const [cloudApplications, setCloudApplications] = useState<CloudSubsidyApplication[]>([]);
  const [shareOrderApplications, setShareOrderApplications] = useState<any[]>([]);
  const [loadingApplications, setLoadingApplications] = useState(false);
  
  // 兑换订单状态
  const [exchangeOrders, setExchangeOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  
  // 交付订单状态
  const [deliveryOrders, setDeliveryOrders] = useState<DeliveryOrder[]>([]);
  const [loadingDelivery, setLoadingDelivery] = useState(false);
  
  // 通知管理状态
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [readNotifications, setReadNotifications] = useState<Set<string>>(new Set());
  
  // 图片预览状态
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState('');

  const menuItems = [
    { id: "dashboard", label: "仪表盘", icon: UserIcon },
    { id: "cloud-subsidy", label: "国补上云申请", icon: Cloud },
    { id: "applications", label: "晒单领积分申请", icon: FileText },
    { id: "orders", label: "兑换订单", icon: ShoppingBag },
    { id: "delivery", label: "交付管理", icon: Truck },
    { id: "notifications", label: "通知管理", icon: Bell },
    { id: "settings", label: "账户与安全", icon: Settings },
  ];

  // 加载用户数据
  useEffect(() => {
    const loadUserData = () => {
      try {
        const userData = localStorage.getItem("cloudshare_user");
        if (userData) {
          const parsedUser = JSON.parse(userData);
          setUser(parsedUser);
          console.log('✅ User loaded:', parsedUser);
        }
        
        // 加载已读通知
        const readNotificationsData = localStorage.getItem("cloudshare_read_notifications");
        if (readNotificationsData) {
          const readIds = JSON.parse(readNotificationsData);
          setReadNotifications(new Set(readIds));
        }
      } catch (error) {
        console.error('❌ Failed to load user data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadUserData();
  }, []);

  // 加载申请记录
  const loadApplications = async () => {
    if (!user) return;
    
    try {
      setLoadingApplications(true);
      const userId = user.userId || user.id || user.user_id;
      
      if (!userId) {
        console.error('❌ No valid userId found for loading applications');
        return;
      }
      
      // 加载国补申请
      const cloudApps = await getUserCloudSubsidyApplicationsAPI(userId);
      setCloudApplications(cloudApps);
      
      // 加载晒单申请
      const shareResponse = await getShareOrderApplicationsAPI();
      const userShareApps = shareResponse.data.filter((app: any) => app.userId === userId);
      setShareOrderApplications(userShareApps);
      
    } catch (error) {
      console.error("Failed to load applications:", error);
    } finally {
      setLoadingApplications(false);
    }
  };

  // 加载兑换订单
  const loadExchangeOrders = async () => {
    if (!user) return;
    
    const userId = user.userId || user.id || user.user_id;
    if (!userId) {
      console.error('❌ No valid userId found for loading exchange orders');
      return;
    }
    
    try {
      setLoadingOrders(true);
      const response = await apiGet<{status: string, data: any[], count: number}>(
        `${API_ENDPOINTS.orders.my}/${userId}`
      );
      
      if (response.status === 'success') {
        setExchangeOrders(response.data);
        console.log('✅ 加载用户兑换订单成功:', response.data);
      }
      
    } catch (error) {
      console.error("❌ 加载兑换订单失败:", error);
      // 如果API失败，使用空数组
      setExchangeOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  // 加载通知数据
  const loadNotifications = async () => {
    if (!user) return;
    
    const userId = user.userId || user.id || user.user_id;
    if (!userId) {
      console.error('❌ No valid userId found for loading notifications');
      return;
    }
    
    try {
      setLoadingNotifications(true);
      
      // 生成用户旅程中的通知数据
      const userNotifications = [];
      
      // 1. 国补申请相关通知
      for (const app of cloudApplications) {
        if (app.status === 'approved' && app.pointsAwarded) {
          userNotifications.push({
            id: `cloud-${app.id}`,
            type: 'cloud_subsidy',
            title: '国补申请审核通过',
            message: `您的国补申请已通过审核，获得 ${app.pointsAwarded} 积分奖励`,
            time: app.updatedAt || app.createdAt,
            status: 'success',
            icon: '✅'
          });
        } else if (app.status === 'rejected') {
          userNotifications.push({
            id: `cloud-${app.id}`,
            type: 'cloud_subsidy',
            title: '国补申请被拒绝',
            message: `您的国补申请未通过审核，原因：${app.adminNotes || '不符合申请条件'}`,
            time: app.updatedAt || app.createdAt,
            status: 'error',
            icon: '❌'
          });
        }
      }
      
      // 2. 晒单申请相关通知
      for (const app of shareOrderApplications) {
        if (app.status === 'approved' && app.pointsAwarded) {
          userNotifications.push({
            id: `share-${app.id}`,
            type: 'share_order',
            title: '晒单申请审核通过',
            message: `您的晒单申请已通过审核，获得 ${app.pointsAwarded} 积分奖励`,
            time: app.auditTime || app.createdAt,
            status: 'success',
            icon: '🎉'
          });
        } else if (app.status === 'rejected') {
          userNotifications.push({
            id: `share-${app.id}`,
            type: 'share_order',
            title: '晒单申请被拒绝',
            message: `您的晒单申请未通过审核，原因：${app.adminRemark || '不符合申请条件'}`,
            time: app.auditTime || app.createdAt,
            status: 'error',
            icon: '❌'
          });
        }
      }
      
      // 3. 兑换订单相关通知
      for (const order of exchangeOrders) {
        if (order.status === 'approved') {
          userNotifications.push({
            id: `exchange-${order.id}`,
            type: 'exchange_order',
            title: '兑换订单审核通过',
            message: `您的 ${order.productName} 兑换申请已通过审核，即将安排发货`,
            time: order.auditTime || order.createdAt,
            status: 'success',
            icon: '📦'
          });
        } else if (order.status === 'rejected') {
          userNotifications.push({
            id: `exchange-${order.id}`,
            type: 'exchange_order',
            title: '兑换订单被拒绝',
            message: `您的 ${order.productName} 兑换申请被拒绝，积分已退还`,
            time: order.auditTime || order.createdAt,
            status: 'error',
            icon: '❌'
          });
        } else if (order.status === 'pending_ship') {
          userNotifications.push({
            id: `exchange-ship-${order.id}`,
            type: 'exchange_order',
            title: '兑换订单待发货',
            message: `您的 ${order.productName} 订单已审核通过，正在准备发货`,
            time: order.auditTime || order.createdAt,
            status: 'info',
            icon: '📋'
          });
        }
      }
      
      // 4. 交付订单相关通知
      for (const order of deliveryOrders) {
        if (order.status === 'shipped' && order.logisticsInfo) {
          userNotifications.push({
            id: `delivery-${order.id}`,
            type: 'delivery',
            title: '商品已发货',
            message: `您的 ${order.productName} 已通过 ${order.logisticsInfo.company} 发货，快递单号：${order.logisticsInfo.trackingNumber}`,
            time: order.shippedAt || order.createdAt,
            status: 'info',
            icon: '🚚'
          });
        } else if (order.status === 'delivered') {
          userNotifications.push({
            id: `delivery-delivered-${order.id}`,
            type: 'delivery',
            title: '商品已送达',
            message: `您的 ${order.productName} 已送达，请确认收货`,
            time: order.deliveredAt || order.createdAt,
            status: 'success',
            icon: '✅'
          });
        } else if (order.status === 'completed') {
          userNotifications.push({
            id: `delivery-completed-${order.id}`,
            type: 'delivery',
            title: '订单已完成',
            message: `您的 ${order.productName} 订单已完成，感谢您的使用`,
            time: order.completedAt || order.createdAt,
            status: 'success',
            icon: '🎊'
          });
        }
      }
      
      // 按时间排序，最新的在前
      userNotifications.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
      
      setNotifications(userNotifications);
      console.log('✅ Loaded notifications:', userNotifications.length);
    } catch (error: any) {
      console.error('❌ Failed to load notifications:', error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  // 加载交付订单
  const loadDeliveryOrders = async () => {
    if (!user) return;
    
    // 尝试多种可能的用户ID字段
    const userId = user.userId || user.id || user.user_id;
    console.log('🔍 Debug user data:', user);
    console.log('🔍 Trying userId:', userId);
    
    if (!userId) {
      console.error('❌ No valid userId found in user data');
      return;
    }
    
    setLoadingDelivery(true);
    try {
      console.log('🚚 Loading user delivery orders for:', userId);
      const result = await getUserDeliveryOrdersAPI(userId, 1, 50);
      setDeliveryOrders(result.orders);
      console.log('✅ Loaded delivery orders:', result.orders.length);
    } catch (error: any) {
      console.error('❌ Failed to load delivery orders:', error);
    } finally {
      setLoadingDelivery(false);
    }
  };

  // 确认收货
  const handleConfirmDelivery = async (orderId: string, userRemark?: string) => {
    if (!user) return;
    
    const userId = user.userId || user.id || user.user_id;
    if (!userId) {
      console.error('❌ No valid userId found for confirm delivery');
      return;
    }
    
    try {
      console.log('📦 Confirming delivery:', orderId);
      await confirmDeliveryAPI(orderId, userId, userRemark);
      console.log('✅ Delivery confirmed successfully');
      
      // 重新加载交付订单
      await loadDeliveryOrders();
      
      // 显示成功提示
      alert('确认收货成功！');
    } catch (error: any) {
      console.error('❌ Failed to confirm delivery:', error);
      alert('确认收货失败：' + (error.message || '未知错误'));
    }
  };

  useEffect(() => {
    if (user) {
      loadApplications();
      loadExchangeOrders();
      loadDeliveryOrders();
    }
  }, [user]);

  // 当数据加载完成后，生成通知
  useEffect(() => {
    if (user && cloudApplications.length >= 0 && shareOrderApplications.length >= 0 && 
        exchangeOrders.length >= 0 && deliveryOrders.length >= 0) {
      loadNotifications();
    }
  }, [user, cloudApplications, shareOrderApplications, exchangeOrders, deliveryOrders]);

  const handleLogout = () => {
    localStorage.removeItem("cloudshare_auth");
    localStorage.removeItem("cloudshare_user");
    localStorage.removeItem("cloudshare_token");
    window.dispatchEvent(new Event("auth-change"));
    window.location.href = '/login';
  };

  const handleViewImage = (imageUrl: string) => {
    setSelectedImageUrl(imageUrl);
    setShowImageDialog(true);
  };

  // 标记通知为已读
  const markNotificationAsRead = (notificationId: string) => {
    const newReadNotifications = new Set(readNotifications);
    newReadNotifications.add(notificationId);
    setReadNotifications(newReadNotifications);
    
    // 保存到localStorage
    localStorage.setItem("cloudshare_read_notifications", JSON.stringify([...newReadNotifications]));
  };

  // 标记所有通知为已读
  const markAllNotificationsAsRead = () => {
    const allNotificationIds = notifications.map(n => n.id);
    const newReadNotifications = new Set([...readNotifications, ...allNotificationIds]);
    setReadNotifications(newReadNotifications);
    
    // 保存到localStorage
    localStorage.setItem("cloudshare_read_notifications", JSON.stringify([...newReadNotifications]));
  };

  // 计算未读通知数量
  const unreadNotificationsCount = notifications.filter(n => !readNotifications.has(n.id)).length;
  
  // 调试信息
  console.log('🔔 通知调试信息:', {
    totalNotifications: notifications.length,
    readNotifications: readNotifications.size,
    unreadCount: unreadNotificationsCount,
    notificationIds: notifications.map(n => n.id),
    readIds: [...readNotifications]
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-slate-600">加载用户信息中...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <UserIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">请先登录</h2>
            <p className="text-gray-600 mb-4">您需要登录后才能访问用户中心</p>
            <Button onClick={() => setLocation("/login")}>
              前往登录
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const renderContent = () => {
    switch(activeTab) {
      case "dashboard":
        return (
          <Card>
            <CardHeader>
              <CardTitle>仪表盘</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {/* 国补申请 */}
                <div 
                  className="text-center p-4 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors"
                  onClick={() => setActiveTab("cloud-subsidy")}
                >
                  <Cloud className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">国补申请</p>
                  <p className="text-xl font-bold">{cloudApplications.length}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    通过: {cloudApplications.filter(app => app.status === 'approved').length}
                  </p>
                </div>
                
                {/* 晒单申请 */}
                <div 
                  className="text-center p-4 bg-green-50 rounded-lg cursor-pointer hover:bg-green-100 transition-colors"
                  onClick={() => setActiveTab("applications")}
                >
                  <FileText className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">晒单申请</p>
                  <p className="text-xl font-bold">{shareOrderApplications.length}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    通过: {shareOrderApplications.filter(app => app.status === 'approved').length}
                  </p>
                </div>
                
                {/* 总积分 */}
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <Coins className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">总积分</p>
                  <p className="text-xl font-bold">
                    {cloudApplications.filter(app => app.pointsAwarded).reduce((sum, app) => sum + (app.pointsAwarded || 0), 0) +
                     shareOrderApplications.filter(app => app.pointsAwarded).reduce((sum, app) => sum + (app.pointsAwarded || 0), 0)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">累计获得</p>
                </div>
                
                {/* 可用积分 */}
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <Coins className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">可用积分</p>
                  <p className="text-xl font-bold">
                    {(cloudApplications.filter(app => app.pointsAwarded).reduce((sum, app) => sum + (app.pointsAwarded || 0), 0) +
                      shareOrderApplications.filter(app => app.pointsAwarded).reduce((sum, app) => sum + (app.pointsAwarded || 0), 0)) -
                     exchangeOrders.reduce((sum, order) => sum + (order.pointCost || 0), 0)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    已消耗: {exchangeOrders.reduce((sum, order) => sum + (order.pointCost || 0), 0)}
                  </p>
                </div>
                
                {/* 兑换订单 */}
                <div 
                  className="text-center p-4 bg-amber-50 rounded-lg cursor-pointer hover:bg-amber-100 transition-colors"
                  onClick={() => setActiveTab("orders")}
                >
                  <ShoppingBag className="h-8 w-8 text-amber-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">兑换订单</p>
                  <p className="text-xl font-bold">{exchangeOrders.length}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    待发货: {exchangeOrders.filter(order => order.status === 'pending_ship').length}
                  </p>
                </div>
              </div>
              
              {/* 第二行数据 */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                {/* 交付订单 */}
                <div 
                  className="text-center p-4 bg-indigo-50 rounded-lg cursor-pointer hover:bg-indigo-100 transition-colors"
                  onClick={() => setActiveTab("delivery")}
                >
                  <Truck className="h-8 w-8 text-indigo-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">交付订单</p>
                  <p className="text-xl font-bold">{deliveryOrders.length}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    已发货: {deliveryOrders.filter(order => order.status === 'shipped').length}
                  </p>
                </div>
                
                {/* 通知消息 */}
                <div 
                  className="text-center p-4 bg-pink-50 rounded-lg cursor-pointer hover:bg-pink-100 transition-colors relative"
                  onClick={() => {
                    setActiveTab("notifications");
                    markAllNotificationsAsRead();
                  }}
                >
                  <Bell className="h-8 w-8 text-pink-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">通知消息</p>
                  <p className="text-xl font-bold">{notifications.length}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    未读: {unreadNotificationsCount}
                  </p>
                  {/* 未读数量提醒 */}
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center min-w-[24px] animate-pulse">
                      {unreadNotificationsCount > 99 ? '99+' : unreadNotificationsCount}
                    </span>
                  )}
                </div>
                
                {/* 账户状态 */}
                <div 
                  className="text-center p-4 bg-teal-50 rounded-lg cursor-pointer hover:bg-teal-100 transition-colors"
                  onClick={() => setActiveTab("settings")}
                >
                  <Settings className="h-8 w-8 text-teal-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">账户状态</p>
                  <p className="text-xl font-bold text-green-600">正常</p>
                  <p className="text-xs text-gray-500 mt-1">安全等级: 高</p>
                </div>
                
                {/* 本月活跃度 */}
                <div className="text-center p-4 bg-cyan-50 rounded-lg">
                  <UserIcon className="h-8 w-8 text-cyan-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">本月活跃度</p>
                  <p className="text-xl font-bold">
                    {Math.min(100, Math.round(
                      ((cloudApplications.length + shareOrderApplications.length + exchangeOrders.length) / 10) * 100
                    ))}%
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    操作: {cloudApplications.length + shareOrderApplications.length + exchangeOrders.length}次
                  </p>
                </div>
              </div>
              
              {/* 快速操作 */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-medium text-gray-700 mb-3">快速操作</h3>
                <div className="flex flex-wrap gap-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => setActiveTab("cloud-subsidy")}
                    className="text-xs"
                  >
                    申请国补
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => setActiveTab("applications")}
                    className="text-xs"
                  >
                    提交晒单
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => window.open('/points-mall', '_blank')}
                    className="text-xs"
                  >
                    积分商城
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => setActiveTab("notifications")}
                    className="text-xs"
                  >
                    查看通知
                  </Button>
                  <Button 
                    size="sm" 
                    variant="destructive"
                    onClick={() => {
                      localStorage.removeItem("cloudshare_read_notifications");
                      setReadNotifications(new Set());
                      console.log('🔄 已清除所有已读状态');
                    }}
                    className="text-xs"
                  >
                    重置通知
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      
      case "cloud-subsidy":
        return (
          <Card>
            <CardHeader>
              <CardTitle>国补上云申请</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingApplications ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p>加载中...</p>
                </div>
              ) : cloudApplications.length === 0 ? (
                <div className="text-center py-8">
                  <Cloud className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">暂无申请记录</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* 表头 */}
                  <div className="flex items-center gap-3 p-3 bg-gray-50 border rounded-lg font-medium text-sm text-gray-700">
                    <div className="w-8"></div>
                    <div className="w-20">申请ID</div>
                    <div className="w-24">活动名称</div>
                    <div className="w-24">用户信息</div>
                    <div className="w-40">订单号</div>
                    <div className="w-16">积分分值</div>
                    <div className="w-16">状态</div>
                    <div className="w-24">申请时间</div>
                    <div className="w-20">审核时间</div>
                  </div>
                  
                  {cloudApplications.map((app) => (
                    <div key={app.id} className="flex items-center gap-3 p-3 border rounded-lg hover:shadow-sm transition-shadow">
                      <div className="p-2 bg-blue-100 rounded">
                        <Cloud className="h-4 w-4 text-blue-600" />
                      </div>
                      
                      <div className="w-20">
                        <span className="font-mono text-xs font-medium">{app.id.slice(-8)}</span>
                      </div>
                      
                      <div className="w-24">
                        <div>
                          <p className="font-medium text-xs">国补上云</p>
                          <p className="text-xs text-gray-500 truncate">{app.activityTitle}</p>
                        </div>
                      </div>
                      
                      <div className="w-24">
                        <div>
                          <p className="font-medium text-xs truncate">{app.userName || '未知'}</p>
                          {app.userPhone && (
                            <p className="text-xs text-gray-500">{app.userPhone}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="w-40">
                        <span className="font-mono text-xs break-all">{app.orderNumber}</span>
                      </div>
                      
                      <div className="w-16">
                        <span className="text-sm font-medium text-green-600">
                          {(app.pointsAwarded !== null && app.pointsAwarded !== undefined) 
                            ? `${app.pointsAwarded}分` : '-'}
                        </span>
                      </div>
                      
                      <div className="w-16">
                        <Badge className={
                          app.status === 'approved' ? 'bg-green-500' :
                          app.status === 'rejected' ? 'bg-red-500' : 'bg-yellow-500'
                        }>
                          {app.status === 'approved' ? '已通过' :
                           app.status === 'rejected' ? '已拒绝' : '审核中'}
                        </Badge>
                      </div>
                      
                      <div className="w-24">
                        <div>
                          <p className="text-xs">{new Date(app.createdAt).toLocaleDateString()}</p>
                          <p className="text-xs text-gray-500">{new Date(app.createdAt).toLocaleTimeString().slice(0, 5)}</p>
                        </div>
                      </div>
                      
                      <div className="w-20 text-xs text-gray-500">
                        {app.status !== 'pending' && app.updatedAt ? (
                          <div>
                            <p>{new Date(app.updatedAt).toLocaleDateString()}</p>
                            <p>{new Date(app.updatedAt).toLocaleTimeString().slice(0, 5)}</p>
                          </div>
                        ) : (
                          <span>-</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      
      case "applications":
        return (
          <Card>
            <CardHeader>
              <CardTitle>晒单领积分申请</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingApplications ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p>加载中...</p>
                </div>
              ) : shareOrderApplications.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">暂无申请记录</p>
                  <Button onClick={() => window.location.href = '/share-order'}>
                    提交晒单
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* 表头 */}
                  <div className="flex items-center gap-3 p-3 bg-gray-50 border rounded-lg font-medium text-sm text-gray-700">
                    <div className="w-8"></div>
                    <div className="w-20">申请ID</div>
                    <div className="w-24">活动名称</div>
                    <div className="w-24">用户信息</div>
                    <div className="w-40">订单号</div>
                    <div className="w-16">积分分值</div>
                    <div className="w-16">状态</div>
                    <div className="w-24">申请时间</div>
                    <div className="w-20">审核时间</div>
                    <div className="flex-shrink-0">凭证</div>
                  </div>
                  
                  {shareOrderApplications.map((app) => (
                    <div key={app.id} className="flex items-center gap-3 p-3 border rounded-lg hover:shadow-sm transition-shadow">
                      <div className="p-2 bg-green-100 rounded">
                        <FileText className="h-4 w-4 text-green-600" />
                      </div>
                      
                      <div className="w-20">
                        <span className="font-mono text-xs font-medium">{app.id.slice(-8)}</span>
                      </div>
                      
                      <div className="w-24">
                        <div>
                          <p className="font-medium text-xs">晒单领积分</p>
                          <p className="text-xs text-gray-500 truncate">{app.merchantName}</p>
                        </div>
                      </div>
                      
                      <div className="w-24">
                        <div>
                          <p className="font-medium text-xs truncate">{app.userName || '未知'}</p>
                          {app.userPhone && (
                            <p className="text-xs text-gray-500">{app.userPhone}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="w-40">
                        <span className="font-mono text-xs break-all">{app.id.slice(-8).toUpperCase()}</span>
                      </div>
                      
                      <div className="w-16">
                        <span className="text-sm font-medium text-green-600">
                          {(app.pointsAwarded !== null && app.pointsAwarded !== undefined) 
                            ? `${app.pointsAwarded}分` : '-'}
                        </span>
                      </div>
                      
                      <div className="w-16">
                        <Badge className={
                          app.status === 'pending' ? 'bg-yellow-500' :
                          app.status === 'approved' ? 'bg-green-500' :
                          'bg-red-500'
                        }>
                          {app.status === 'pending' ? '审核中' :
                           app.status === 'approved' ? '已通过' : '已拒绝'}
                        </Badge>
                      </div>
                      
                      <div className="w-24">
                        <div>
                          <p className="text-xs">{new Date(app.createdAt).toLocaleDateString()}</p>
                          <p className="text-xs text-gray-500">{new Date(app.createdAt).toLocaleTimeString().slice(0, 5)}</p>
                        </div>
                      </div>
                      
                      <div className="w-20 text-xs text-gray-500">
                        {app.status !== 'pending' && app.updatedAt ? (
                          <div>
                            <p>{new Date(app.updatedAt).toLocaleDateString()}</p>
                            <p>{new Date(app.updatedAt).toLocaleTimeString().slice(0, 5)}</p>
                          </div>
                        ) : (
                          <span>-</span>
                        )}
                      </div>
                      
                      <div className="flex-shrink-0">
                        {app.proofImageUrl && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewImage(app.proofImageUrl)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      
      case "orders":
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                兑换订单
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingOrders ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  <span className="ml-2">加载兑换订单中...</span>
                </div>
              ) : exchangeOrders.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingBag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">暂无兑换订单</p>
                  <p className="text-sm text-gray-400 mt-2">
                    您还没有进行过积分兑换
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* 统计信息 */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {exchangeOrders.length}
                      </div>
                      <div className="text-sm text-blue-600">总兑换订单</div>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">
                        {exchangeOrders.filter(o => o.status === 'pending_audit').length}
                      </div>
                      <div className="text-sm text-yellow-600">待审核</div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {exchangeOrders.filter(o => o.status === 'pending_ship').length}
                      </div>
                      <div className="text-sm text-green-600">待发货</div>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        {exchangeOrders.reduce((sum, order) => sum + (order.pointCost || 0), 0)}
                      </div>
                      <div className="text-sm text-purple-600">消耗积分</div>
                    </div>
                  </div>

                  {/* 订单列表 */}
                  <div className="space-y-4">
                    {exchangeOrders.map((order) => (
                      <div key={order.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-4">
                            {/* 商品信息 */}
                            <div className="flex-shrink-0">
                              <div className="h-16 w-16 rounded-lg bg-gray-200 flex items-center justify-center">
                                <Package className="h-8 w-8 text-gray-400" />
                              </div>
                            </div>
                            
                            {/* 订单信息 */}
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <h3 className="font-medium text-gray-900">{order.productName}</h3>
                                <Badge variant="outline" className="text-xs">
                                  {order.productType === 'physical' ? '实物' : '虚拟'}
                                </Badge>
                                <Badge className={
                                  order.status === 'pending_audit' ? 'bg-yellow-100 text-yellow-800' :
                                  order.status === 'pending_ship' ? 'bg-blue-100 text-blue-800' :
                                  order.status === 'shipped' ? 'bg-purple-100 text-purple-800' :
                                  order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                  'bg-gray-100 text-gray-800'
                                }>
                                  {order.status === 'pending_audit' ? '待审核' :
                                   order.status === 'pending_ship' ? '待发货' :
                                   order.status === 'shipped' ? '已发货' :
                                   order.status === 'delivered' ? '已送达' :
                                   order.status === 'completed' ? '已完成' : order.status}
                                </Badge>
                              </div>
                              
                              <div className="space-y-1 text-sm text-gray-600">
                                <div className="flex items-center space-x-4">
                                  <span>订单号: {order.orderSn}</span>
                                  <span className="flex items-center gap-1">
                                    <Coins className="h-4 w-4 text-amber-600" />
                                    {order.pointCost}积分
                                  </span>
                                </div>
                                <div className="text-xs text-gray-500">
                                  下单时间: {new Date(order.createdAt).toLocaleString()}
                                </div>
                                {order.auditTime && (
                                  <div className="text-xs text-gray-500">
                                    审核时间: {new Date(order.auditTime).toLocaleString()}
                                  </div>
                                )}
                                {order.adminRemark && (
                                  <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                                    <div className="font-medium text-gray-700 mb-1">管理员备注:</div>
                                    <div className="text-gray-600">{order.adminRemark}</div>
                                  </div>
                                )}
                                
                                {/* 收货信息 */}
                                {order.deliveryInfo && (
                                  <div className="mt-2 p-2 bg-blue-50 rounded text-xs">
                                    <div className="font-medium text-blue-700 mb-1">收货信息:</div>
                                    {order.productType === 'physical' ? (
                                      <div className="text-blue-600">
                                        <div>收货人: {order.deliveryInfo.name}</div>
                                        <div>电话: {order.deliveryInfo.phone}</div>
                                        <div>地址: {order.deliveryInfo.address}</div>
                                      </div>
                                    ) : (
                                      <div className="text-blue-600">
                                        邮箱: {order.deliveryInfo.email}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        );
      
      case "delivery":
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                交付管理
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingDelivery ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  <span className="ml-2">加载交付订单中...</span>
                </div>
              ) : deliveryOrders.length === 0 ? (
                <div className="text-center py-8">
                  <Truck className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">暂无交付订单</p>
                  <p className="text-sm text-gray-400 mt-2">
                    当您的兑换订单审核通过后，系统会自动创建交付订单
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* 统计信息 */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {deliveryOrders.length}
                      </div>
                      <div className="text-sm text-blue-600">总交付订单</div>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">
                        {deliveryOrders.filter(o => ['pending', 'processing'].includes(o.status)).length}
                      </div>
                      <div className="text-sm text-yellow-600">处理中</div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {deliveryOrders.filter(o => o.status === 'delivered').length}
                      </div>
                      <div className="text-sm text-green-600">已送达</div>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-gray-600">
                        {deliveryOrders.filter(o => o.status === 'completed').length}
                      </div>
                      <div className="text-sm text-gray-600">已完成</div>
                    </div>
                  </div>

                  {/* 订单列表 */}
                  <div className="space-y-4">
                    {deliveryOrders.map((order) => (
                      <div key={order.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-4">
                            {/* 商品图片 */}
                            <div className="flex-shrink-0">
                              {order.product?.mainImage ? (
                                <img
                                  src={order.product.mainImage}
                                  alt={order.productName}
                                  className="h-16 w-16 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="h-16 w-16 rounded-lg bg-gray-200 flex items-center justify-center">
                                  <Truck className="h-8 w-8 text-gray-400" />
                                </div>
                              )}
                            </div>
                            
                            {/* 订单信息 */}
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <h3 className="font-medium text-gray-900">{order.productName}</h3>
                                <Badge variant="outline" className="text-xs">
                                  {order.productType === 'physical' ? '实物' : '虚拟'}
                                </Badge>
                                <Badge className={
                                  order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                  order.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                                  order.status === 'shipped' ? 'bg-purple-100 text-purple-800' :
                                  order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                  order.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                                  'bg-red-100 text-red-800'
                                }>
                                  {order.status === 'pending' ? '待处理' :
                                   order.status === 'processing' ? '处理中' :
                                   order.status === 'shipped' ? '已发货' :
                                   order.status === 'delivered' ? '已送达' :
                                   order.status === 'completed' ? '已完成' :
                                   order.status === 'failed' ? '失败' : '已取消'}
                                </Badge>
                              </div>
                              
                              <div className="space-y-1 text-sm text-gray-600">
                                <div className="flex items-center space-x-4">
                                  <span>订单号: {order.orderSn}</span>
                                  <span>交付单号: {order.deliverySn}</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                  {order.deliveryMethod === 'express' && <Truck className="h-4 w-4" />}
                                  {order.deliveryMethod === 'email' && <Eye className="h-4 w-4" />}
                                  <span>
                                    {order.deliveryMethod === 'express' ? '快递配送' : 
                                     order.deliveryMethod === 'email' ? '邮件交付' : '自动交付'}
                                  </span>
                                </div>
                                <div className="text-xs text-gray-500">
                                  创建时间: {new Date(order.createdAt).toLocaleString()}
                                </div>
                                
                                {/* 物流信息 */}
                                {order.logisticsInfo && (
                                  <div className="mt-2 p-2 bg-blue-50 rounded text-xs">
                                    <div className="font-medium text-blue-700 mb-1">物流信息:</div>
                                    <div className="text-blue-600 space-y-1">
                                      {order.logisticsInfo.company && (
                                        <div>快递公司: {order.logisticsInfo.company}</div>
                                      )}
                                      {order.logisticsInfo.trackingNumber && (
                                        <div>快递单号: {order.logisticsInfo.trackingNumber}</div>
                                      )}
                                      {order.logisticsInfo.shippedAt && (
                                        <div>发货时间: {new Date(order.logisticsInfo.shippedAt).toLocaleString()}</div>
                                      )}
                                    </div>
                                  </div>
                                )}
                                
                                {/* 虚拟商品内容 */}
                                {order.virtualContent && (
                                  <div className="mt-2 p-2 bg-blue-50 rounded text-xs">
                                    <div className="font-medium text-blue-700 mb-1">虚拟商品内容:</div>
                                    <pre className="whitespace-pre-wrap text-blue-600">
                                      {JSON.stringify(order.virtualContent, null, 2)}
                                    </pre>
                                  </div>
                                )}
                                
                                {/* 失败原因 */}
                                {order.failureReason && (
                                  <div className="mt-2 p-2 bg-red-50 rounded text-xs">
                                    <div className="font-medium text-red-700 mb-1">失败原因:</div>
                                    <div className="text-red-600">{order.failureReason}</div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          {/* 操作按钮 */}
                          <div className="flex-shrink-0">
                            {order.status === 'delivered' && (
                              <Button
                                size="sm"
                                onClick={() => handleConfirmDelivery(order.id)}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                确认收货
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        );

      case "notifications":
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                通知管理
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingNotifications ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  <span className="ml-2">加载通知中...</span>
                </div>
              ) : notifications.length === 0 ? (
                <div className="text-center py-8">
                  <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">暂无通知</p>
                  <p className="text-sm text-gray-400 mt-2">
                    您的重要信息提醒将在这里显示
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* 通知统计 */}
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {notifications.length}
                      </div>
                      <div className="text-sm text-blue-600">总通知</div>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">
                        {unreadNotificationsCount}
                      </div>
                      <div className="text-sm text-orange-600">未读通知</div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {notifications.filter(n => n.status === 'success').length}
                      </div>
                      <div className="text-sm text-green-600">成功通知</div>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">
                        {notifications.filter(n => n.status === 'info').length}
                      </div>
                      <div className="text-sm text-yellow-600">信息通知</div>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-red-600">
                        {notifications.filter(n => n.status === 'error').length}
                      </div>
                      <div className="text-sm text-red-600">错误通知</div>
                    </div>
                  </div>

                  {/* 通知列表 */}
                  <div className="space-y-3">
                    {notifications.map((notification) => {
                      const isUnread = !readNotifications.has(notification.id);
                      return (
                        <div 
                          key={notification.id} 
                          className={`p-4 rounded-lg border-l-4 relative cursor-pointer transition-all ${
                            notification.status === 'success' ? 'border-green-500 bg-green-50' :
                            notification.status === 'error' ? 'border-red-500 bg-red-50' :
                            notification.status === 'info' ? 'border-blue-500 bg-blue-50' :
                            'border-gray-500 bg-gray-50'
                          } ${isUnread ? 'ring-2 ring-orange-200' : ''}`}
                          onClick={() => markNotificationAsRead(notification.id)}
                        >
                          {/* 未读标识 */}
                          {isUnread && (
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                          )}
                          
                          <div className="flex items-start justify-between">
                            <div className="flex items-start space-x-3">
                              <div className="text-2xl">{notification.icon}</div>
                              <div className="flex-1">
                                <h3 className={`font-medium mb-1 ${isUnread ? 'text-gray-900 font-bold' : 'text-gray-700'}`}>
                                  {notification.title}
                                  {isUnread && <span className="ml-2 text-xs text-orange-600">[新]</span>}
                                </h3>
                                <p className="text-sm text-gray-600 mb-2">
                                  {notification.message}
                                </p>
                                <div className="flex items-center space-x-4 text-xs text-gray-500">
                                  <span>类型: {
                                    notification.type === 'cloud_subsidy' ? '国补申请' :
                                    notification.type === 'share_order' ? '晒单申请' :
                                    notification.type === 'exchange_order' ? '兑换订单' :
                                    notification.type === 'delivery' ? '交付管理' : '其他'
                                  }</span>
                                  <span>时间: {new Date(notification.time).toLocaleString()}</span>
                                  <span className={isUnread ? 'text-orange-600 font-medium' : 'text-gray-400'}>
                                    {isUnread ? '未读' : '已读'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          <Badge 
                            variant="outline" 
                            className={
                              notification.status === 'success' ? 'border-green-500 text-green-700' :
                              notification.status === 'error' ? 'border-red-500 text-red-700' :
                              notification.status === 'info' ? 'border-blue-500 text-blue-700' :
                              'border-gray-500 text-gray-700'
                            }
                          >
                            {notification.status === 'success' ? '成功' :
                             notification.status === 'error' ? '失败' :
                             notification.status === 'info' ? '信息' : '其他'}
                          </Badge>
                        </div>
                      </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        );
      
      default:
        return (
          <Card>
            <CardHeader>
              <CardTitle>功能开发中</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500">该功能正在开发中，敬请期待...</p>
            </CardContent>
          </Card>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 pt-24 pb-8">
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-3 space-y-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-4 mb-6">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={user.avatar} />
                    <AvatarFallback>{user.nickname?.charAt(0) || 'U'}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="font-bold text-lg">{user.nickname}</h2>
                    <p className="text-gray-600">{user.mobile}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Coins className="h-4 w-4 text-amber-600" />
                      <span className="font-bold text-amber-600">
                        {cloudApplications.filter(app => app.pointsAwarded).reduce((sum, app) => sum + (app.pointsAwarded || 0), 0) +
                         shareOrderApplications.filter(app => app.pointsAwarded).reduce((sum, app) => sum + (app.pointsAwarded || 0), 0)}积分
                      </span>
                    </div>
                  </div>
                </div>
                
                <nav className="space-y-2">
                  {menuItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        // 如果点击通知管理，标记所有通知为已读
                        if (item.id === "notifications") {
                          markAllNotificationsAsRead();
                        }
                      }}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-3 text-left text-sm font-medium rounded-lg transition-colors relative",
                        activeTab === item.id 
                          ? "bg-primary text-white" 
                          : "text-gray-600 hover:bg-gray-100"
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                      {/* 通知管理未读数量提醒 */}
                      {item.id === "notifications" && unreadNotificationsCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center min-w-[20px] animate-pulse">
                          {unreadNotificationsCount > 99 ? '99+' : unreadNotificationsCount}
                        </span>
                      )}
                    </button>
                  ))}
                </nav>
                
                <Button 
                  variant="outline" 
                  onClick={handleLogout}
                  className="w-full mt-6"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  退出登录
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-9">
            {renderContent()}
          </div>
        </div>
      </div>

      {/* 图片预览弹窗 */}
      <Dialog open={showImageDialog} onOpenChange={setShowImageDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>消费凭证截图</DialogTitle>
          </DialogHeader>
          <div className="flex justify-center">
            {selectedImageUrl && (
              <img 
                src={`http://localhost:3001${selectedImageUrl}`}
                alt="消费凭证"
                className="max-w-full max-h-[70vh] object-contain rounded-lg"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
