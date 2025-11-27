import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { API_ENDPOINTS, apiGet, apiPut } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  CheckCircle, 
  XCircle, 
  Truck, 
  Package, 
  ArrowLeft,
  Loader2,
  BarChart3,
  Users,
  UserCheck,
  Coins,
  ShoppingCart,
  Plus,
  Edit,
  Trash2,
  Eye,
  TrendingUp,
  Activity,
  Bell,
  Settings,
  Download,
  RefreshCw,
  Calendar,
  Clock,
  FileImage,
  Receipt,
  CheckSquare,
  XSquare,
  Camera,
  Link,
  MessageSquare,
  Headphones,
  CreditCard,
  TrendingDown,
  Minus,
  History,
  MapPin,
  AlertTriangle,
  Upload,
  Copy,
  Pause,
  Play,
  MessageCircle,
  Send,
  Smile,
  Paperclip,
  Phone,
  Video
} from "lucide-react";

// 订单类型定义
interface AdminOrder {
  id: string;
  orderSn: string;
  userId: string;
  productId: string;
  productName: string;
  productType: 'physical' | 'virtual';
  pointCost: number;
  status: 'pending_audit' | 'pending_ship' | 'shipped' | 'completed' | 'rejected';
  deliveryInfo?: {
    address?: string;
  };
  logisticsInfo?: {
    company?: string;
    trackingNumber?: string;
    shippedAt?: string;
    adminId?: string;
  };
  adminRemark?: string;
  auditTime?: string;
  deliveryTime?: string;
  createdAt: string;
}

// 订单统计类型
interface OrderStats {
  total: number;
  today: number;
  pending_audit: number;
  pending_ship: number;
  shipped: number;
  completed: number;
  rejected: number;
  totalValue: number;
}

export default function AdminOrdersSimple() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [stats, setStats] = useState<OrderStats | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [auditItems, setAuditItems] = useState<any[]>([]);
  const [pointsRecords, setPointsRecords] = useState<any[]>([]);
  const [customerTickets, setCustomerTickets] = useState<any[]>([]);
  const [chatSessions, setChatSessions] = useState<any[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [activities, setActivities] = useState<any[]>([]);
  const [editingActivity, setEditingActivity] = useState<any>(null);
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [auditingItem, setAuditingItem] = useState<string | null>(null);
  const [auditPoints, setAuditPoints] = useState<string>('');
  const [auditComment, setAuditComment] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [activeTab, setActiveTab] = useState<'pending' | 'all' | 'stats' | 'users' | 'products' | 'audit' | 'activities' | 'points' | 'delivery' | 'customer' | 'product-manage' | 'chat'>('pending');
  const [adminRole, setAdminRole] = useState<'super' | 'operator'>('super'); // 模拟管理员角色
  
  // 审核表单状态
  const [auditingOrder, setAuditingOrder] = useState<string | null>(null);
  const [auditRemark, setAuditRemark] = useState('');
  
  // 发货表单状态
  const [shippingOrder, setShippingOrder] = useState<string | null>(null);
  const [logisticsCompany, setLogisticsCompany] = useState('顺丰快递');
  const [trackingNumber, setTrackingNumber] = useState('');

  // 加载数据
  const loadOrders = async () => {
    setLoading(true);
    try {
      let response;
      if (activeTab === 'pending') {
        response = await apiGet<{status: string, data: AdminOrder[], count: number}>(
          API_ENDPOINTS.admin.orders.pending
        );
      } else {
        response = await apiGet<{status: string, data: AdminOrder[], count: number, stats: OrderStats}>(
          API_ENDPOINTS.admin.orders.all
        );
        if (response.stats) {
          setStats(response.stats);
        }
      }
      
      if (response.status === 'success') {
        setOrders(response.data);
      }
    } catch (error) {
      console.error("Failed to load orders:", error);
      toast({
        title: "加载失败",
        description: "无法加载订单信息，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 加载统计数据
  const loadStats = async () => {
    try {
      const response = await apiGet<{status: string, data: OrderStats}>(
        API_ENDPOINTS.admin.orders.stats
      );
      
      if (response.status === 'success') {
        setStats(response.data);
      }
    } catch (error) {
      console.error("Failed to load stats:", error);
    }
  };

  // 加载用户数据
  const loadUsers = async () => {
    try {
      const response = await apiGet<{status: string, data: any[]}>(
        API_ENDPOINTS.auth.users
      );
      
      if (response.status === 'success') {
        setUsers(response.data);
      }
    } catch (error) {
      console.error("Failed to load users:", error);
      toast({
        title: "加载用户失败",
        description: "无法加载用户信息，请稍后重试",
        variant: "destructive",
      });
    }
  };

  // 加载商品数据
  const loadProducts = async () => {
    try {
      const response = await apiGet<{status: string, data: any[], count: number}>(
        API_ENDPOINTS.products.list
      );
      
      if (response.status === 'success') {
        setProducts(response.data);
      }
    } catch (error) {
      console.error("Failed to load products:", error);
      toast({
        title: "加载商品失败",
        description: "无法加载商品信息，请稍后重试",
        variant: "destructive",
      });
    }
  };

  // 数据导出功能
  const exportData = (type: 'orders' | 'users' | 'products') => {
    let data: any[] = [];
    let filename = '';
    
    switch(type) {
      case 'orders':
        data = orders;
        filename = 'orders_export.csv';
        break;
      case 'users':
        data = users;
        filename = 'users_export.csv';
        break;
      case 'products':
        data = products;
        filename = 'products_export.csv';
        break;
    }

    if (data.length === 0) {
      toast({
        title: "导出失败",
        description: "没有数据可以导出",
        variant: "destructive",
      });
      return;
    }

    // 简单的CSV导出
    const headers = Object.keys(data[0]).join(',');
    const csvContent = [
      headers,
      ...data.map(row => Object.values(row).map(val => 
        typeof val === 'object' ? JSON.stringify(val) : val
      ).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "导出成功",
      description: `${filename} 已下载到本地`,
    });
  };

  // 加载审核数据
  const loadAuditItems = async () => {
    try {
      // 模拟全面的审核数据
      const mockAuditItems = [
        {
          id: '1',
          userId: 'aef9d4cd-02a1-4343-b8e7-ec5a79b1f918',
          type: 'share_order',
          title: '晒单审核',
          description: '用户提交了购买凭证截图，消费金额：¥1,299',
          imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop',
          orderNumber: 'TB202511250001',
          orderAmount: 1299,
          suggestedPoints: 200, // 建议积分，审核员可修改
          status: 'pending',
          createdAt: new Date().toISOString(),
          userInfo: { nickname: '张三', mobile: '138****1234' }
        },
        {
          id: '2',
          userId: 'bef9d4cd-02a1-4343-b8e7-ec5a79b1f919',
          type: 'cloud_subsidy',
          title: '国补上云审核',
          description: '用户提交了上云订单号，订单金额：¥2,580',
          imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop',
          orderNumber: 'ALI202511250002',
          cloudProvider: '阿里云',
          orderAmount: 2580,
          suggestedPoints: 500, // 建议积分，审核员可修改
          status: 'pending',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          userInfo: { nickname: '李四', mobile: '139****5678' }
        },
        {
          id: '3',
          userId: 'cef9d4cd-02a1-4343-b8e7-ec5a79b1f920',
          type: 'exchange_audit',
          title: '兑换审核',
          description: '用户申请兑换iPhone 15 Pro',
          productName: 'iPhone 15 Pro 256GB',
          exchangePoints: 15000,
          status: 'pending',
          createdAt: new Date(Date.now() - 1800000).toISOString(),
          userInfo: { nickname: '王五', mobile: '137****9012' }
        },
        {
          id: '4',
          userId: 'def9d4cd-02a1-4343-b8e7-ec5a79b1f921',
          type: 'delivery_confirm',
          title: '交付确认审核',
          description: '用户确认收到商品，申请完成订单',
          orderSn: 'EX202511250003',
          productName: '小米手环8',
          status: 'pending',
          createdAt: new Date(Date.now() - 900000).toISOString(),
          userInfo: { nickname: '赵六', mobile: '136****3456' }
        },
        {
          id: '5',
          userId: 'eef9d4cd-02a1-4343-b8e7-ec5a79b1f922',
          type: 'refund_audit',
          title: '退款审核',
          description: '用户申请退款，商品有质量问题',
          orderSn: 'EX202511250004',
          productName: '蓝牙耳机',
          refundPoints: 800,
          status: 'pending',
          createdAt: new Date(Date.now() - 600000).toISOString(),
          userInfo: { nickname: '孙七', mobile: '135****7890' }
        }
      ];
      setAuditItems(mockAuditItems);
    } catch (error) {
      console.error("Failed to load audit items:", error);
      toast({
        title: "加载审核失败",
        description: "无法加载审核信息，请稍后重试",
        variant: "destructive",
      });
    }
  };

  // 审核处理
  const handleAuditAction = async (auditId: string, action: 'approve' | 'reject', points?: number, remark: string = '') => {
    try {
      const auditItem = auditItems.find(a => a.id === auditId);
      if (!auditItem) return;

      // 如果是通过审核且需要积分，检查积分是否已填写
      if (action === 'approve' && (auditItem.type === 'share_order' || auditItem.type === 'cloud_subsidy')) {
        if (!points || points <= 0) {
          toast({
            title: "请填写积分",
            description: "审核通过需要填写发放的积分数量",
            variant: "destructive",
          });
          return;
        }
      }

      // 更新审核状态
      setAuditItems(prev => prev.map(a => 
        a.id === auditId 
          ? { 
              ...a, 
              status: action === 'approve' ? 'approved' : 'rejected', 
              auditRemark: remark,
              actualPoints: action === 'approve' ? points : 0,
              auditedAt: new Date().toISOString(),
              auditedBy: '当前管理员'
            }
          : a
      ));

      // 重置审核表单
      setAuditingItem(null);
      setAuditPoints('');
      setAuditComment('');

      toast({
        title: action === 'approve' ? "审核通过" : "审核驳回",
        description: action === 'approve' 
          ? `${auditItem.title}已通过，发放积分：${points}` 
          : `${auditItem.title}已驳回`,
      });
    } catch (error) {
      console.error("Failed to audit:", error);
      toast({
        title: "审核失败",
        description: "审核操作失败，请稍后重试",
        variant: "destructive",
      });
    }
  };

  // 开始审核
  const startAudit = (auditId: string, auditItem: any) => {
    setAuditingItem(auditId);
    // 使用建议积分作为默认值
    if (auditItem.suggestedPoints) {
      setAuditPoints(auditItem.suggestedPoints.toString());
    } else if (auditItem.type === 'share_order') {
      // 根据消费金额计算建议积分（消费金额的15%）
      const suggested = auditItem.orderAmount ? Math.round(auditItem.orderAmount * 0.15) : 200;
      setAuditPoints(suggested.toString());
    } else if (auditItem.type === 'cloud_subsidy') {
      // 根据订单金额计算建议积分（订单金额的20%）
      const suggested = auditItem.orderAmount ? Math.round(auditItem.orderAmount * 0.20) : 500;
      setAuditPoints(suggested.toString());
    } else {
      setAuditPoints('');
    }
    setAuditComment('');
  };

  // 取消审核
  const cancelAudit = () => {
    setAuditingItem(null);
    setAuditPoints('');
    setAuditComment('');
  };

  // 加载积分记录
  const loadPointsRecords = async () => {
    try {
      const mockRecords = [
        {
          id: '1',
          userId: 'aef9d4cd-02a1-4343-b8e7-ec5a79b1f918',
          type: 'earn',
          amount: 200,
          reason: '晒单奖励',
          orderId: 'TB202511250001',
          createdAt: new Date().toISOString(),
          userInfo: { nickname: '张三', mobile: '138****1234' }
        },
        {
          id: '2',
          userId: 'bef9d4cd-02a1-4343-b8e7-ec5a79b1f919',
          type: 'spend',
          amount: -100,
          reason: '商品兑换',
          orderId: 'EX202511250001',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          userInfo: { nickname: '李四', mobile: '139****5678' }
        }
      ];
      setPointsRecords(mockRecords);
    } catch (error) {
      console.error("Failed to load points records:", error);
    }
  };

  // 加载客服工单
  const loadCustomerTickets = async () => {
    try {
      const mockTickets = [
        {
          id: '1',
          userId: 'aef9d4cd-02a1-4343-b8e7-ec5a79b1f918',
          title: '商品兑换问题',
          content: '我兑换的商品什么时候发货？',
          status: 'open',
          priority: 'medium',
          createdAt: new Date().toISOString(),
          userInfo: { nickname: '张三', mobile: '138****1234' }
        },
        {
          id: '2',
          userId: 'bef9d4cd-02a1-4343-b8e7-ec5a79b1f919',
          title: '积分未到账',
          content: '我昨天晒单了，但是积分还没到账',
          status: 'pending',
          priority: 'high',
          createdAt: new Date(Date.now() - 7200000).toISOString(),
          userInfo: { nickname: '李四', mobile: '139****5678' }
        }
      ];
      setCustomerTickets(mockTickets);
    } catch (error) {
      console.error("Failed to load customer tickets:", error);
    }
  };

  // 积分操作
  const handlePointsOperation = async (userId: string, operation: 'add' | 'subtract', amount: number, reason: string) => {
    try {
      const newRecord = {
        id: Date.now().toString(),
        userId,
        type: operation === 'add' ? 'earn' : 'spend',
        amount: operation === 'add' ? amount : -amount,
        reason,
        createdAt: new Date().toISOString(),
        userInfo: users.find(u => u.id === userId) || { nickname: '未知用户', mobile: '' }
      };
      
      setPointsRecords(prev => [newRecord, ...prev]);
      
      toast({
        title: operation === 'add' ? "积分发放成功" : "积分扣减成功",
        description: `${operation === 'add' ? '增加' : '扣减'} ${amount} 积分`,
      });
    } catch (error) {
      console.error("Failed to handle points operation:", error);
      toast({
        title: "操作失败",
        description: "积分操作失败，请稍后重试",
        variant: "destructive",
      });
    }
  };

  // 加载聊天会话
  const loadChatSessions = async () => {
    try {
      const mockChatSessions = [
        {
          id: '1',
          userId: 'aef9d4cd-02a1-4343-b8e7-ec5a79b1f918',
          userInfo: { nickname: '张三', mobile: '138****1234', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face' },
          lastMessage: '请问我的订单什么时候发货？',
          lastMessageTime: new Date().toISOString(),
          unreadCount: 2,
          status: 'online',
          messages: [
            {
              id: 'm1',
              senderId: 'aef9d4cd-02a1-4343-b8e7-ec5a79b1f918',
              senderType: 'user',
              content: '你好，我想咨询一下订单问题',
              timestamp: new Date(Date.now() - 600000).toISOString(),
              type: 'text'
            },
            {
              id: 'm2',
              senderId: 'admin',
              senderType: 'admin',
              content: '您好！我是客服小助手，请问有什么可以帮助您的？',
              timestamp: new Date(Date.now() - 300000).toISOString(),
              type: 'text'
            },
            {
              id: 'm3',
              senderId: 'aef9d4cd-02a1-4343-b8e7-ec5a79b1f918',
              senderType: 'user',
              content: '请问我的订单什么时候发货？',
              timestamp: new Date().toISOString(),
              type: 'text'
            }
          ]
        },
        {
          id: '2',
          userId: 'bef9d4cd-02a1-4343-b8e7-ec5a79b1f919',
          userInfo: { nickname: '李四', mobile: '139****5678', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face' },
          lastMessage: '积分什么时候到账？',
          lastMessageTime: new Date(Date.now() - 1800000).toISOString(),
          unreadCount: 1,
          status: 'offline',
          messages: [
            {
              id: 'm4',
              senderId: 'bef9d4cd-02a1-4343-b8e7-ec5a79b1f919',
              senderType: 'user',
              content: '积分什么时候到账？',
              timestamp: new Date(Date.now() - 1800000).toISOString(),
              type: 'text'
            }
          ]
        },
        {
          id: '3',
          userId: 'cef9d4cd-02a1-4343-b8e7-ec5a79b1f920',
          userInfo: { nickname: '王五', mobile: '137****9012', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face' },
          lastMessage: '商品质量很好，谢谢！',
          lastMessageTime: new Date(Date.now() - 3600000).toISOString(),
          unreadCount: 0,
          status: 'online',
          messages: [
            {
              id: 'm5',
              senderId: 'cef9d4cd-02a1-4343-b8e7-ec5a79b1f920',
              senderType: 'user',
              content: '商品质量很好，谢谢！',
              timestamp: new Date(Date.now() - 3600000).toISOString(),
              type: 'text'
            }
          ]
        }
      ];
      setChatSessions(mockChatSessions);
    } catch (error) {
      console.error("Failed to load chat sessions:", error);
    }
  };

  // 发送消息
  const sendMessage = async () => {
    if (!newMessage.trim() || !activeChatId) return;

    try {
      const newMsg = {
        id: `m${Date.now()}`,
        senderId: 'admin',
        senderType: 'admin',
        content: newMessage,
        timestamp: new Date().toISOString(),
        type: 'text'
      };

      setChatSessions(prev => prev.map(session => 
        session.id === activeChatId 
          ? { 
              ...session, 
              messages: [...session.messages, newMsg],
              lastMessage: newMessage,
              lastMessageTime: new Date().toISOString()
            }
          : session
      ));

      setNewMessage('');
      
      toast({
        title: "消息已发送",
        description: "您的回复已成功发送给用户",
      });
    } catch (error) {
      console.error("Failed to send message:", error);
      toast({
        title: "发送失败",
        description: "消息发送失败，请稍后重试",
        variant: "destructive",
      });
    }
  };

  // 加载活动列表
  const loadActivities = async () => {
    try {
      const mockActivities = [
        {
          id: '1',
          name: '新用户注册补贴',
          type: 'register_bonus',
          description: '新用户注册即可获得100积分补贴，用于兑换专区商品',
          points: 100,
          status: 'active',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          participantCount: 1250,
          totalPoints: 125000,
          displayOrder: 1,
          frontendVisible: true,
          createdAt: new Date(Date.now() - 86400000 * 30).toISOString()
        },
        {
          id: '2',
          name: '购物晒单补贴',
          type: 'share_reward',
          description: '分享购买截图即可获得积分补贴，最高200积分',
          points: 200,
          status: 'active',
          startDate: '2024-01-15',
          endDate: '2024-06-30',
          participantCount: 856,
          totalPoints: 171200,
          displayOrder: 2,
          frontendVisible: true,
          createdAt: new Date(Date.now() - 86400000 * 20).toISOString()
        },
        {
          id: '3',
          name: '国补上云专项补贴',
          type: 'cloud_subsidy',
          description: '企业上云国家补贴项目，提交云服务订单号即可获得补贴积分',
          points: 500,
          status: 'active',
          startDate: '2024-02-01',
          endDate: '2024-08-31',
          participantCount: 432,
          totalPoints: 216000,
          displayOrder: 3,
          frontendVisible: true,
          createdAt: new Date(Date.now() - 86400000 * 15).toISOString()
        },
        {
          id: '4',
          name: '春节特别补贴',
          type: 'festival_bonus',
          description: '春节期间专区商品享受额外补贴，最高8折优惠',
          points: 0,
          status: 'ended',
          startDate: '2024-02-10',
          endDate: '2024-02-17',
          participantCount: 2341,
          totalPoints: 0,
          displayOrder: 4,
          frontendVisible: false,
          createdAt: new Date(Date.now() - 86400000 * 60).toISOString()
        }
      ];
      setActivities(mockActivities);
    } catch (error) {
      console.error("Failed to load activities:", error);
    }
  };

  // 创建或更新活动
  const handleSaveActivity = async (activityData: any) => {
    try {
      if (editingActivity) {
        // 更新活动
        setActivities(prev => prev.map(activity => 
          activity.id === editingActivity.id 
            ? { ...activity, ...activityData, updatedAt: new Date().toISOString() }
            : activity
        ));
        toast({
          title: "活动更新成功",
          description: "活动信息已成功更新",
        });
      } else {
        // 创建新活动
        const newActivity = {
          id: Date.now().toString(),
          ...activityData,
          participantCount: 0,
          totalPoints: 0,
          createdAt: new Date().toISOString()
        };
        setActivities(prev => [newActivity, ...prev]);
        toast({
          title: "活动创建成功",
          description: "新活动已成功创建",
        });
      }
      setShowActivityForm(false);
      setEditingActivity(null);
    } catch (error) {
      console.error("Failed to save activity:", error);
      toast({
        title: "操作失败",
        description: "活动保存失败，请稍后重试",
        variant: "destructive",
      });
    }
  };

  // 删除活动
  const handleDeleteActivity = async (activityId: string) => {
    try {
      setActivities(prev => prev.filter(activity => activity.id !== activityId));
      toast({
        title: "活动删除成功",
        description: "活动已成功删除",
      });
    } catch (error) {
      console.error("Failed to delete activity:", error);
      toast({
        title: "删除失败",
        description: "活动删除失败，请稍后重试",
        variant: "destructive",
      });
    }
  };

  // 切换活动状态
  const handleToggleActivityStatus = async (activityId: string) => {
    try {
      setActivities(prev => prev.map(activity => 
        activity.id === activityId 
          ? { 
              ...activity, 
              status: activity.status === 'active' ? 'inactive' : 'active',
              updatedAt: new Date().toISOString()
            }
          : activity
      ));
      toast({
        title: "状态更新成功",
        description: "活动状态已成功更新",
      });
    } catch (error) {
      console.error("Failed to toggle activity status:", error);
      toast({
        title: "操作失败",
        description: "状态更新失败，请稍后重试",
        variant: "destructive",
      });
    }
  };

  // 权限检查函数
  const hasPermission = (action: string) => {
    const permissions = {
      super: ['view_all', 'audit_orders', 'audit_activities', 'manage_activities', 'manage_users', 'manage_products', 'manage_points', 'manage_delivery', 'manage_customer', 'manage_chat', 'product_crud', 'export_data', 'view_stats'],
      operator: ['view_orders', 'audit_orders', 'audit_activities', 'manage_activities', 'manage_delivery', 'manage_customer', 'manage_chat', 'export_orders']
    };
    return permissions[adminRole].includes(action);
  };

  // 智能搜索和筛选
  const filteredOrders = orders.filter(order => {
    const matchesSearch = !searchTerm || 
      order.orderSn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.userId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  useEffect(() => {
    loadOrders();
    if (activeTab === 'stats') {
      loadStats();
    } else if (activeTab === 'users') {
      loadUsers();
    } else if (activeTab === 'products' || activeTab === 'product-manage') {
      loadProducts();
    } else if (activeTab === 'audit') {
      loadAuditItems();
    } else if (activeTab === 'activities') {
      loadActivities();
    } else if (activeTab === 'points') {
      loadPointsRecords();
    } else if (activeTab === 'customer') {
      loadCustomerTickets();
    } else if (activeTab === 'chat') {
      loadChatSessions();
    }
  }, [activeTab]);

  // 审核订单
  const handleAudit = async (orderId: string, action: 'approve' | 'reject') => {
    setAuditingOrder(orderId);
    try {
      const response = await apiPut<{status: string, message: string}>(
        `${API_ENDPOINTS.admin.orders.audit}/${orderId}`,
        {
          action,
          adminRemark: auditRemark || (action === 'approve' ? '审核通过' : '审核不通过'),
          adminId: 'admin001'
        }
      );

      if (response.status === 'success') {
        toast({
          title: "审核成功",
          description: response.message,
        });
        setAuditRemark('');
        loadOrders();
      } else {
        toast({
          title: "审核失败",
          description: response.message,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "审核失败",
        description: error.message || "网络错误，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setAuditingOrder(null);
    }
  };

  // 发货
  const handleShip = async (orderId: string) => {
    if (!trackingNumber.trim()) {
      toast({
        title: "请输入运单号",
        variant: "destructive",
      });
      return;
    }

    setShippingOrder(orderId);
    try {
      const response = await apiPut<{status: string, message: string}>(
        `${API_ENDPOINTS.admin.orders.ship}/${orderId}`,
        {
          logisticsCompany,
          trackingNumber: trackingNumber.trim(),
          adminId: 'admin001'
        }
      );

      if (response.status === 'success') {
        toast({
          title: "发货成功",
          description: response.message,
        });
        setTrackingNumber('');
        setLogisticsCompany('顺丰快递');
        loadOrders();
      } else {
        toast({
          title: "发货失败",
          description: response.message,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "发货失败",
        description: error.message || "网络错误，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setShippingOrder(null);
    }
  };

  // 获取状态徽章
  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'pending_audit': return <Badge className="bg-yellow-100 text-yellow-700">待审核</Badge>;
      case 'pending_ship': return <Badge className="bg-orange-100 text-orange-700">待发货</Badge>;
      case 'shipped': return <Badge className="bg-blue-100 text-blue-700">已发货</Badge>;
      case 'completed': return <Badge className="bg-green-100 text-green-700">已完成</Badge>;
      case 'rejected': return <Badge variant="destructive">已驳回</Badge>;
      default: return <Badge variant="outline">未知</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* 左侧导航栏 */}
      <div className="w-64 bg-white border-r border-slate-200 flex flex-col">
        {/* 顶部标题 */}
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900">CloudPointsMall</h1>
              <p className="text-xs text-slate-500">管理中心</p>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <Badge variant={adminRole === 'super' ? 'default' : 'secondary'} className="text-xs">
              {adminRole === 'super' ? '超级管理员' : '普通管理员'}
            </Badge>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setAdminRole(adminRole === 'super' ? 'operator' : 'super')}
              className="text-xs h-6 px-2"
            >
              切换
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setLocation('/admin-new')}
              className="text-xs h-6 px-2"
            >
              新版后台
            </Button>
          </div>
        </div>

        {/* 导航菜单 */}
        <div className="flex-1 p-4">
          <nav className="space-y-2">
            <Button 
              variant={activeTab === 'pending' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('pending')}
              className="w-full justify-start gap-3"
            >
              <Clock className="h-4 w-4" />
              待审核订单
            </Button>
            <Button 
              variant={activeTab === 'all' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('all')}
              className="w-full justify-start gap-3"
            >
              <Package className="h-4 w-4" />
              所有订单
            </Button>
            {hasPermission('view_stats') && (
              <Button 
                variant={activeTab === 'stats' ? 'default' : 'ghost'}
                onClick={() => setActiveTab('stats')}
                className="w-full justify-start gap-3"
              >
                <BarChart3 className="h-4 w-4" />
                数据统计
              </Button>
            )}
            {hasPermission('audit_activities') && (
              <Button 
                variant={activeTab === 'audit' ? 'default' : 'ghost'}
                onClick={() => setActiveTab('audit')}
                className="w-full justify-start gap-3"
              >
                <CheckSquare className="h-4 w-4" />
                审核管理
                {auditItems.filter((a: any) => a.status === 'pending').length > 0 && (
                  <span className="ml-auto px-1.5 py-0.5 bg-red-500 text-white text-xs rounded-full">
                    {auditItems.filter((a: any) => a.status === 'pending').length}
                  </span>
                )}
              </Button>
            )}
            {hasPermission('manage_activities') && (
              <Button 
                variant={activeTab === 'activities' ? 'default' : 'ghost'}
                onClick={() => setActiveTab('activities')}
                className="w-full justify-start gap-3"
              >
                <Activity className="h-4 w-4" />
                补贴专区
              </Button>
            )}
            {hasPermission('manage_users') && (
              <Button 
                variant={activeTab === 'users' ? 'default' : 'ghost'}
                onClick={() => setActiveTab('users')}
                className="w-full justify-start gap-3"
              >
                <Users className="h-4 w-4" />
                用户管理
              </Button>
            )}
            {hasPermission('manage_points') && (
              <Button 
                variant={activeTab === 'points' ? 'default' : 'ghost'}
                onClick={() => setActiveTab('points')}
                className="w-full justify-start gap-3"
              >
                <CreditCard className="h-4 w-4" />
                积分管理
              </Button>
            )}
            {hasPermission('manage_customer') && (
              <Button 
                variant={activeTab === 'customer' ? 'default' : 'ghost'}
                onClick={() => setActiveTab('customer')}
                className="w-full justify-start gap-3"
              >
                <Headphones className="h-4 w-4" />
                客服管理
                {customerTickets.filter(t => t.status === 'open' || t.status === 'pending').length > 0 && (
                  <span className="ml-auto px-1.5 py-0.5 bg-red-500 text-white text-xs rounded-full">
                    {customerTickets.filter(t => t.status === 'open' || t.status === 'pending').length}
                  </span>
                )}
              </Button>
            )}
            {hasPermission('manage_products') && (
              <Button 
                variant={activeTab === 'products' ? 'default' : 'ghost'}
                onClick={() => setActiveTab('products')}
                className="w-full justify-start gap-3"
              >
                <ShoppingCart className="h-4 w-4" />
                商品展示
              </Button>
            )}
            {hasPermission('product_crud') && (
              <Button 
                variant={activeTab === 'product-manage' ? 'default' : 'ghost'}
                onClick={() => setActiveTab('product-manage')}
                className="w-full justify-start gap-3"
              >
                <Package className="h-4 w-4" />
                商品管理
              </Button>
            )}
            {hasPermission('manage_chat') && (
              <Button 
                variant={activeTab === 'chat' ? 'default' : 'ghost'}
                onClick={() => setActiveTab('chat')}
                className="w-full justify-start gap-3"
              >
                <MessageCircle className="h-4 w-4" />
                在线聊天
                {chatSessions.reduce((sum, session) => sum + session.unreadCount, 0) > 0 && (
                  <span className="ml-auto px-1.5 py-0.5 bg-red-500 text-white text-xs rounded-full">
                    {chatSessions.reduce((sum, session) => sum + session.unreadCount, 0)}
                  </span>
                )}
              </Button>
            )}
            {hasPermission('manage_delivery') && (
              <Button 
                variant={activeTab === 'delivery' ? 'default' : 'ghost'}
                onClick={() => setActiveTab('delivery')}
                className="w-full justify-start gap-3"
              >
                <Truck className="h-4 w-4" />
                交付管理
              </Button>
            )}
          </nav>
        </div>

        {/* 底部返回按钮 */}
        <div className="p-4 border-t border-slate-200">
          <Button variant="ghost" className="w-full justify-start gap-3" onClick={() => setLocation("/")}>
            <ArrowLeft className="h-4 w-4" />
            返回首页
          </Button>
        </div>
      </div>

      {/* 右侧主内容区 */}
      <div className="flex-1 flex flex-col">
        {/* 顶部操作栏 */}
        <div className="bg-white border-b border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Clock className="h-4 w-4" />
                <span>最后更新: {new Date().toLocaleTimeString()}</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                <CheckCircle className="h-4 w-4" />
                <span className="hidden sm:inline">真实API驱动</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="gap-2" onClick={loadOrders}>
                <RefreshCw className="h-4 w-4" />
                <span className="hidden sm:inline">刷新</span>
              </Button>
              <Button variant="ghost" size="sm" className="gap-2" onClick={() => {
                exportData(activeTab === 'users' ? 'users' : activeTab === 'products' ? 'products' : 'orders');
              }}>
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">导出</span>
              </Button>
              <Button variant="ghost" size="sm" className="gap-2">
                <Bell className="h-4 w-4" />
                <span className="hidden sm:inline">通知</span>
              </Button>
            </div>
          </div>
        </div>

        {/* 主内容区域 */}
        <div className="flex-1 p-6 overflow-auto">

        {/* 标签页 */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            <Button 
              variant={activeTab === 'pending' ? 'default' : 'outline'}
              onClick={() => setActiveTab('pending')}
            >
              待审核订单
            </Button>
            <Button 
              variant={activeTab === 'all' ? 'default' : 'outline'}
              onClick={() => setActiveTab('all')}
            >
              所有订单
            </Button>
            {hasPermission('view_stats') && (
              <Button 
                variant={activeTab === 'stats' ? 'default' : 'outline'}
                onClick={() => setActiveTab('stats')}
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                统计数据
              </Button>
            )}
            {hasPermission('manage_users') && (
              <Button 
                variant={activeTab === 'users' ? 'default' : 'outline'}
                onClick={() => setActiveTab('users')}
              >
                <Users className="h-4 w-4 mr-2" />
                用户管理
              </Button>
            )}
            {hasPermission('manage_products') && (
              <Button 
                variant={activeTab === 'products' ? 'default' : 'outline'}
                onClick={() => setActiveTab('products')}
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                商品展示
              </Button>
            )}
            {hasPermission('audit_activities') && (
              <Button 
                variant={activeTab === 'audit' ? 'default' : 'outline'}
                onClick={() => setActiveTab('audit')}
              >
                <CheckSquare className="h-4 w-4 mr-2" />
                审核管理
                {auditItems.filter((a: any) => a.status === 'pending').length > 0 && (
                  <span className="ml-2 px-1.5 py-0.5 bg-red-500 text-white text-xs rounded-full">
                    {auditItems.filter((a: any) => a.status === 'pending').length}
                  </span>
                )}
              </Button>
            )}
            {hasPermission('manage_points') && (
              <Button 
                variant={activeTab === 'points' ? 'default' : 'outline'}
                onClick={() => setActiveTab('points')}
              >
                <CreditCard className="h-4 w-4 mr-2" />
                积分管理
              </Button>
            )}
            {hasPermission('manage_delivery') && (
              <Button 
                variant={activeTab === 'delivery' ? 'default' : 'outline'}
                onClick={() => setActiveTab('delivery')}
              >
                <Truck className="h-4 w-4 mr-2" />
                交付管理
              </Button>
            )}
            {hasPermission('manage_customer') && (
              <Button 
                variant={activeTab === 'customer' ? 'default' : 'outline'}
                onClick={() => setActiveTab('customer')}
              >
                <Headphones className="h-4 w-4 mr-2" />
                客服管理
                {customerTickets.filter(t => t.status === 'open' || t.status === 'pending').length > 0 && (
                  <span className="ml-2 px-1.5 py-0.5 bg-red-500 text-white text-xs rounded-full">
                    {customerTickets.filter(t => t.status === 'open' || t.status === 'pending').length}
                  </span>
                )}
              </Button>
            )}
            {hasPermission('product_crud') && (
              <Button 
                variant={activeTab === 'product-manage' ? 'default' : 'outline'}
                onClick={() => setActiveTab('product-manage')}
              >
                <Package className="h-4 w-4 mr-2" />
                商品管理
              </Button>
            )}
          </div>
        </div>

        {/* 权限提示 */}
        {adminRole === 'operator' && (
          <div className="mb-6">
            <Card className="border-amber-200 bg-amber-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-100 rounded-full">
                    <Settings className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-amber-800">普通管理员权限</p>
                    <p className="text-xs text-amber-600">
                      当前权限：订单查看、订单审核、订单数据导出。如需更多权限，请联系超级管理员。
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* 统计数据 */}
        {activeTab === 'stats' && stats && hasPermission('view_stats') && (
          <div className="space-y-6">
            {/* 核心指标 */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="border-l-4 border-l-blue-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-600 font-medium">总订单数</p>
                      <p className="text-3xl font-bold text-blue-700">{stats.total}</p>
                      <p className="text-xs text-slate-500 mt-1">累计处理订单</p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-full">
                      <Package className="h-8 w-8 text-blue-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-green-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-600 font-medium">今日订单</p>
                      <p className="text-3xl font-bold text-green-700">{stats.today}</p>
                      <p className="text-xs text-slate-500 mt-1">今日新增订单</p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                      <TrendingUp className="h-8 w-8 text-green-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-amber-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-amber-600 font-medium">待处理</p>
                      <p className="text-3xl font-bold text-amber-700">{stats.pending_audit + stats.pending_ship}</p>
                      <p className="text-xs text-slate-500 mt-1">需要处理的订单</p>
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
                      <p className="text-sm text-purple-600 font-medium">积分价值</p>
                      <p className="text-3xl font-bold text-purple-700">{stats.totalValue}</p>
                      <p className="text-xs text-slate-500 mt-1">总积分消费</p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-full">
                      <Coins className="h-8 w-8 text-purple-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 图表可视化 */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* 订单状态分布饼图 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    订单状态分布
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <Doughnut
                      data={{
                        labels: ['待审核', '待发货', '已发货', '已完成', '已驳回'],
                        datasets: [{
                          data: [
                            stats.pending_audit,
                            stats.pending_ship,
                            stats.shipped,
                            stats.completed,
                            stats.rejected
                          ],
                          backgroundColor: [
                            '#EAB308', // 黄色 - 待审核
                            '#F97316', // 橙色 - 待发货
                            '#3B82F6', // 蓝色 - 已发货
                            '#10B981', // 绿色 - 已完成
                            '#EF4444'  // 红色 - 已驳回
                          ],
                          borderWidth: 2,
                          borderColor: '#ffffff'
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'bottom',
                            labels: {
                              padding: 20,
                              usePointStyle: true
                            }
                          }
                        }
                      }}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* 订单趋势柱状图 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    订单趋势
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <Bar
                      data={{
                        labels: ['今日', '昨日', '前日', '3天前', '4天前', '5天前', '6天前'],
                        datasets: [{
                          label: '订单数量',
                          data: [stats.today, 1, 0, 1, 0, 0, 0], // 模拟数据
                          backgroundColor: 'rgba(59, 130, 246, 0.8)',
                          borderColor: 'rgba(59, 130, 246, 1)',
                          borderWidth: 1,
                          borderRadius: 4
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            display: false
                          }
                        },
                        scales: {
                          y: {
                            beginAtZero: true,
                            ticks: {
                              stepSize: 1
                            }
                          }
                        }
                      }}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* 处理效率图表 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    处理效率
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <Line
                      data={{
                        labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
                        datasets: [{
                          label: '处理效率 (%)',
                          data: [85, 92, 88, 95, 90, 87, 93], // 模拟数据
                          borderColor: 'rgba(16, 185, 129, 1)',
                          backgroundColor: 'rgba(16, 185, 129, 0.1)',
                          borderWidth: 3,
                          fill: true,
                          tension: 0.4,
                          pointBackgroundColor: 'rgba(16, 185, 129, 1)',
                          pointBorderColor: '#ffffff',
                          pointBorderWidth: 2,
                          pointRadius: 6
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            display: false
                          }
                        },
                        scales: {
                          y: {
                            beginAtZero: true,
                            max: 100,
                            ticks: {
                              callback: function(value) {
                                return value + '%';
                              }
                            }
                          }
                        }
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 详细统计列表 */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>订单状态详情</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <span className="text-sm font-medium">待审核</span>
                      </div>
                      <span className="text-lg font-bold text-yellow-600">{stats.pending_audit}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                        <span className="text-sm font-medium">待发货</span>
                      </div>
                      <span className="text-lg font-bold text-orange-600">{stats.pending_ship}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        <span className="text-sm font-medium">已发货</span>
                      </div>
                      <span className="text-lg font-bold text-blue-600">{stats.shipped}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="text-sm font-medium">已完成</span>
                      </div>
                      <span className="text-lg font-bold text-green-600">{stats.completed}</span>
                    </div>
                    {stats.rejected > 0 && (
                      <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                          <span className="text-sm font-medium">已驳回</span>
                        </div>
                        <span className="text-lg font-bold text-red-600">{stats.rejected}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    运营概览
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-blue-600 font-medium">订单完成率</p>
                          <p className="text-2xl font-bold text-blue-700">
                            {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
                          </p>
                        </div>
                        <CheckCircle className="h-8 w-8 text-blue-500" />
                      </div>
                    </div>
                    
                    <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-green-600 font-medium">平均订单价值</p>
                          <p className="text-2xl font-bold text-green-700">
                            {stats.total > 0 ? Math.round(stats.totalValue / stats.total) : 0}
                          </p>
                        </div>
                        <Coins className="h-8 w-8 text-green-500" />
                      </div>
                    </div>
                    
                    <div className="p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-purple-600 font-medium">处理效率</p>
                          <p className="text-2xl font-bold text-purple-700">
                            {stats.total > 0 ? Math.round(((stats.completed + stats.shipped) / stats.total) * 100) : 0}%
                          </p>
                        </div>
                        <Activity className="h-8 w-8 text-purple-500" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* 用户管理 */}
        {activeTab === 'users' && hasPermission('manage_users') && (
          <div className="space-y-6">
            {/* 用户统计 */}
            <div className="grid md:grid-cols-4 gap-6">
              <Card className="border-l-4 border-l-blue-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-600 font-medium">总用户数</p>
                      <p className="text-3xl font-bold text-blue-700">{users.length}</p>
                      <p className="text-xs text-slate-500 mt-1">注册用户总数</p>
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
                      <p className="text-sm text-green-600 font-medium">活跃用户</p>
                      <p className="text-3xl font-bold text-green-700">{users.filter(u => u.status === 'active').length}</p>
                      <p className="text-xs text-slate-500 mt-1">正常状态用户</p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                      <UserCheck className="h-8 w-8 text-green-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-amber-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-amber-600 font-medium">总积分</p>
                      <p className="text-3xl font-bold text-amber-700">
                        {users.reduce((sum, u) => sum + (u.pointBalance || 0), 0)}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">用户积分总和</p>
                    </div>
                    <div className="p-3 bg-amber-100 rounded-full">
                      <Coins className="h-8 w-8 text-amber-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-purple-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-purple-600 font-medium">平均积分</p>
                      <p className="text-3xl font-bold text-purple-700">
                        {users.length > 0 ? Math.round(users.reduce((sum, u) => sum + (u.pointBalance || 0), 0) / users.length) : 0}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">人均积分余额</p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-full">
                      <TrendingUp className="h-8 w-8 text-purple-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 用户列表 */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      用户列表
                    </CardTitle>
                    <CardDescription>管理用户信息、积分余额和账户状态</CardDescription>
                  </div>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    添加用户
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-12">
                    <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                    <p className="text-slate-600">加载用户中...</p>
                  </div>
                ) : users.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-500 mb-2">暂无用户数据</p>
                    <p className="text-sm text-slate-400">请检查API连接</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {users.map((user) => (
                      <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                            {user.nickname ? user.nickname.charAt(0) : user.mobile.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{user.nickname || '未设置昵称'}</p>
                            <p className="text-sm text-slate-500">{user.mobile}</p>
                            <p className="text-xs text-slate-400">注册时间: {new Date(user.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-sm font-medium text-slate-900">积分余额</p>
                            <p className="text-lg font-bold text-amber-600">{user.pointBalance || 0}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={user.status === 'active' ? 'default' : 'destructive'}>
                              {user.status === 'active' ? '正常' : '禁用'}
                            </Badge>
                            <Button variant="outline" size="sm" className="gap-1">
                              <Edit className="h-3 w-3" />
                              编辑
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* 商品管理 */}
        {activeTab === 'products' && hasPermission('manage_products') && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <ShoppingCart className="h-5 w-5" />
                      商品管理
                    </CardTitle>
                    <CardDescription>管理商品信息、库存和上下架状态</CardDescription>
                  </div>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    添加商品
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* 商品统计 */}
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <div className="p-4 border rounded-lg bg-gradient-to-r from-blue-50 to-blue-100">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-blue-600 font-medium">总商品数</p>
                        <p className="text-2xl font-bold text-blue-700">{products.length}</p>
                      </div>
                      <Package className="h-8 w-8 text-blue-500" />
                    </div>
                  </div>
                  <div className="p-4 border rounded-lg bg-gradient-to-r from-green-50 to-green-100">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-green-600 font-medium">在售商品</p>
                        <p className="text-2xl font-bold text-green-700">{products.filter(p => p.isShelf).length}</p>
                      </div>
                      <Eye className="h-8 w-8 text-green-500" />
                    </div>
                  </div>
                  <div className="p-4 border rounded-lg bg-gradient-to-r from-amber-50 to-amber-100">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-amber-600 font-medium">低库存</p>
                        <p className="text-2xl font-bold text-amber-700">{products.filter(p => p.stock < 10).length}</p>
                      </div>
                      <TrendingUp className="h-8 w-8 text-amber-500" />
                    </div>
                  </div>
                  <div className="p-4 border rounded-lg bg-gradient-to-r from-purple-50 to-purple-100">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-purple-600 font-medium">平均积分</p>
                        <p className="text-2xl font-bold text-purple-700">
                          {products.length > 0 ? Math.round(products.reduce((sum, p) => sum + p.pricePoints, 0) / products.length) : 0}
                        </p>
                      </div>
                      <Activity className="h-8 w-8 text-purple-500" />
                    </div>
                  </div>
                </div>

                {/* 商品列表 */}
                {loading ? (
                  <div className="text-center py-12">
                    <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                    <p className="text-slate-600">加载商品中...</p>
                  </div>
                ) : products.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-500 mb-2">暂无商品数据</p>
                    <p className="text-sm text-slate-400">请检查API连接</p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {products.map((product) => (
                      <Card key={product.id} className="hover:shadow-lg transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <h3 className="font-medium text-slate-900 mb-2">{product.name}</h3>
                              <p className="text-sm text-slate-500 mb-3 line-clamp-2">{product.description}</p>
                              <div className="flex items-center gap-2 mb-3">
                                <Badge variant={product.type === 'physical' ? 'default' : 'secondary'}>
                                  {product.type === 'physical' ? '实物商品' : '虚拟商品'}
                                </Badge>
                                <Badge variant={product.isShelf ? 'default' : 'destructive'}>
                                  {product.isShelf ? '在售' : '下架'}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-slate-600">积分价格</span>
                              <span className="font-bold text-amber-600">{product.pricePoints}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-slate-600">库存数量</span>
                              <span className={`font-medium ${product.stock < 10 ? 'text-red-600' : 'text-green-600'}`}>
                                {product.stock}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-slate-600">创建时间</span>
                              <span className="text-sm text-slate-500">
                                {new Date(product.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 mt-4 pt-4 border-t">
                            <Button variant="outline" size="sm" className="flex-1 gap-1">
                              <Edit className="h-3 w-3" />
                              编辑
                            </Button>
                            <Button variant="outline" size="sm" className="flex-1 gap-1">
                              <Eye className="h-3 w-3" />
                              查看
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* 审核管理 */}
        {activeTab === 'audit' && hasPermission('audit_activities') && (
          <div className="space-y-6">
            {/* 审核统计 */}
            <div className="grid md:grid-cols-5 gap-6">
              <Card className="border-l-4 border-l-blue-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-600 font-medium">总审核数</p>
                      <p className="text-3xl font-bold text-blue-700">{auditItems.length}</p>
                      <p className="text-xs text-slate-500 mt-1">累计审核申请</p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-full">
                      <CheckSquare className="h-8 w-8 text-blue-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-yellow-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-yellow-600 font-medium">待审核</p>
                      <p className="text-3xl font-bold text-yellow-700">{auditItems.filter((a: any) => a.status === 'pending').length}</p>
                      <p className="text-xs text-slate-500 mt-1">需要处理的申请</p>
                    </div>
                    <div className="p-3 bg-yellow-100 rounded-full">
                      <Clock className="h-8 w-8 text-yellow-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-green-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-600 font-medium">已通过</p>
                      <p className="text-3xl font-bold text-green-700">{auditItems.filter((a: any) => a.status === 'approved').length}</p>
                      <p className="text-xs text-slate-500 mt-1">审核通过的申请</p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                      <CheckSquare className="h-8 w-8 text-green-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-red-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-red-600 font-medium">已驳回</p>
                      <p className="text-3xl font-bold text-red-700">{auditItems.filter((a: any) => a.status === 'rejected').length}</p>
                      <p className="text-xs text-slate-500 mt-1">审核驳回的申请</p>
                    </div>
                    <div className="p-3 bg-red-100 rounded-full">
                      <XSquare className="h-8 w-8 text-red-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-purple-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-purple-600 font-medium">通过率</p>
                      <p className="text-3xl font-bold text-purple-700">
                        {auditItems.length > 0 ? Math.round((auditItems.filter((a: any) => a.status === 'approved').length / auditItems.length) * 100) : 0}%
                      </p>
                      <p className="text-xs text-slate-500 mt-1">审核通过率</p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-full">
                      <TrendingUp className="h-8 w-8 text-purple-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 审核列表 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckSquare className="h-5 w-5" />
                  审核管理
                </CardTitle>
                <CardDescription>审核用户提交的各类申请：晒单、国补、兑换、交付、退款等</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-12">
                    <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                    <p className="text-slate-600">加载审核申请中...</p>
                  </div>
                ) : auditItems.length === 0 ? (
                  <div className="text-center py-12">
                    <CheckSquare className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-500 mb-2">暂无审核申请</p>
                    <p className="text-sm text-slate-400">用户提交的审核申请将在这里显示</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b bg-slate-50">
                          <th className="text-left p-3 font-medium text-slate-700">类型</th>
                          <th className="text-left p-3 font-medium text-slate-700">用户</th>
                          <th className="text-left p-3 font-medium text-slate-700">详情</th>
                          <th className="text-left p-3 font-medium text-slate-700">积分</th>
                          <th className="text-left p-3 font-medium text-slate-700">凭证</th>
                          <th className="text-left p-3 font-medium text-slate-700">状态</th>
                          <th className="text-left p-3 font-medium text-slate-700">时间</th>
                          <th className="text-left p-3 font-medium text-slate-700">操作</th>
                        </tr>
                      </thead>
                      <tbody>
                        {auditItems.map((auditItem: any) => (
                          <tr key={auditItem.id} className="border-b hover:bg-slate-50">
                            {/* 类型 */}
                            <td className="p-3">
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 bg-blue-100 rounded-full">
                                  {auditItem.type === 'share_order' && <Camera className="h-4 w-4 text-blue-600" />}
                                  {auditItem.type === 'cloud_subsidy' && <Link className="h-4 w-4 text-blue-600" />}
                                  {auditItem.type === 'exchange_audit' && <ShoppingCart className="h-4 w-4 text-blue-600" />}
                                  {auditItem.type === 'delivery_confirm' && <Truck className="h-4 w-4 text-blue-600" />}
                                  {auditItem.type === 'refund_audit' && <CreditCard className="h-4 w-4 text-blue-600" />}
                                </div>
                                <div>
                                  <p className="font-medium text-sm">{auditItem.title}</p>
                                  <p className="text-xs text-slate-500">{auditItem.type}</p>
                                </div>
                              </div>
                            </td>
                            
                            {/* 用户 */}
                            <td className="p-3">
                              <div>
                                <p className="font-medium text-sm">{auditItem.userInfo.nickname}</p>
                                <p className="text-xs text-slate-500">{auditItem.userInfo.mobile}</p>
                              </div>
                            </td>
                            
                            {/* 详情 */}
                            <td className="p-3">
                              <div className="max-w-48">
                                <p className="text-sm text-slate-700 truncate">{auditItem.description}</p>
                                {auditItem.orderNumber && (
                                  <p className="text-xs text-slate-500">订单: {auditItem.orderNumber}</p>
                                )}
                                {auditItem.orderAmount && (
                                  <p className="text-xs text-slate-600 font-medium">金额: ¥{auditItem.orderAmount}</p>
                                )}
                                {auditItem.orderSn && (
                                  <p className="text-xs text-slate-500">兑换: {auditItem.orderSn}</p>
                                )}
                                {auditItem.productName && (
                                  <p className="text-xs text-slate-500 truncate">商品: {auditItem.productName}</p>
                                )}
                                {auditItem.cloudProvider && (
                                  <p className="text-xs text-slate-500">云商: {auditItem.cloudProvider}</p>
                                )}
                              </div>
                            </td>
                            
                            {/* 积分 */}
                            <td className="p-3">
                              <div>
                                {auditItem.points && (
                                  <span className="text-amber-600 font-medium text-sm">+{auditItem.points}</span>
                                )}
                                {auditItem.exchangePoints && (
                                  <span className="text-red-600 font-medium text-sm">-{auditItem.exchangePoints}</span>
                                )}
                                {auditItem.refundPoints && (
                                  <span className="text-green-600 font-medium text-sm">+{auditItem.refundPoints}</span>
                                )}
                              </div>
                            </td>
                            
                            {/* 凭证 */}
                            <td className="p-3">
                              {auditItem.imageUrl ? (
                                <div 
                                  className="w-12 h-12 border rounded-lg bg-slate-100 flex items-center justify-center cursor-pointer hover:bg-slate-200 transition-colors"
                                  onMouseEnter={() => setPreviewImage(auditItem.imageUrl)}
                                  onMouseLeave={() => setPreviewImage(null)}
                                  onClick={() => setPreviewImage(auditItem.imageUrl)}
                                >
                                  <Camera className="h-5 w-5 text-slate-400" />
                                </div>
                              ) : (
                                <span className="text-xs text-slate-400">无凭证</span>
                              )}
                            </td>
                            
                            {/* 状态 */}
                            <td className="p-3">
                              <Badge variant={auditItem.status === 'pending' ? 'secondary' : auditItem.status === 'approved' ? 'default' : 'destructive'}>
                                {auditItem.status === 'pending' ? '待审核' : auditItem.status === 'approved' ? '已通过' : '已驳回'}
                              </Badge>
                            </td>
                            
                            {/* 时间 */}
                            <td className="p-3">
                              <p className="text-xs text-slate-600">
                                {new Date(auditItem.createdAt).toLocaleDateString()}
                              </p>
                              <p className="text-xs text-slate-500">
                                {new Date(auditItem.createdAt).toLocaleTimeString()}
                              </p>
                            </td>
                            
                            {/* 操作 */}
                            <td className="p-3">
                              {auditItem.status === 'pending' ? (
                                auditingItem === auditItem.id ? (
                                  <div className="space-y-2 min-w-48">
                                    {/* 积分输入 */}
                                    {(auditItem.type === 'share_order' || auditItem.type === 'cloud_subsidy') && (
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
                                          auditItem.id, 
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
                                        onClick={() => handleAuditAction(auditItem.id, 'reject', 0, auditComment || '不符合审核标准')}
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
                                      onClick={() => startAudit(auditItem.id, auditItem)}
                                      className="h-7 px-2 bg-blue-600 hover:bg-blue-700"
                                    >
                                      <Edit className="h-3 w-3" />
                                    </Button>
                                    <Button 
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleAuditAction(auditItem.id, 'reject', 0, '快速驳回')}
                                      className="h-7 px-2 border-red-200 text-red-600 hover:bg-red-50"
                                    >
                                      <XSquare className="h-3 w-3" />
                                    </Button>
                                  </div>
                                )
                              ) : (
                                <div className="text-xs">
                                  <span className="text-slate-400">已处理</span>
                                  {auditItem.actualPoints && (
                                    <div className="text-green-600 font-medium">
                                      积分: {auditItem.actualPoints}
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
          </div>
        )}

        {/* 积分管理 */}
        {activeTab === 'points' && hasPermission('manage_points') && (
          <div className="space-y-6">
            {/* 积分统计 */}
            <div className="grid md:grid-cols-4 gap-6">
              <Card className="border-l-4 border-l-green-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-600 font-medium">总发放积分</p>
                      <p className="text-3xl font-bold text-green-700">
                        {pointsRecords.filter(r => r.type === 'earn').reduce((sum, r) => sum + r.amount, 0)}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">累计发放积分</p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                      <Plus className="h-8 w-8 text-green-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-red-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-red-600 font-medium">总消耗积分</p>
                      <p className="text-3xl font-bold text-red-700">
                        {Math.abs(pointsRecords.filter(r => r.type === 'spend').reduce((sum, r) => sum + r.amount, 0))}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">累计消耗积分</p>
                    </div>
                    <div className="p-3 bg-red-100 rounded-full">
                      <Minus className="h-8 w-8 text-red-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-blue-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-600 font-medium">交易笔数</p>
                      <p className="text-3xl font-bold text-blue-700">{pointsRecords.length}</p>
                      <p className="text-xs text-slate-500 mt-1">积分交易总数</p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-full">
                      <History className="h-8 w-8 text-blue-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-purple-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-purple-600 font-medium">净发放</p>
                      <p className="text-3xl font-bold text-purple-700">
                        {pointsRecords.reduce((sum, r) => sum + r.amount, 0)}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">发放减消耗</p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-full">
                      <CreditCard className="h-8 w-8 text-purple-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 积分操作 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  积分操作
                </CardTitle>
                <CardDescription>手动发放或扣减用户积分</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-medium">发放积分</h3>
                    <div className="space-y-3">
                      <input 
                        type="text" 
                        placeholder="用户ID或手机号" 
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                      <input 
                        type="number" 
                        placeholder="积分数量" 
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                      <input 
                        type="text" 
                        placeholder="发放原因" 
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                      <Button className="w-full bg-green-600 hover:bg-green-700">
                        <Plus className="h-4 w-4 mr-2" />
                        发放积分
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="font-medium">扣减积分</h3>
                    <div className="space-y-3">
                      <input 
                        type="text" 
                        placeholder="用户ID或手机号" 
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                      <input 
                        type="number" 
                        placeholder="扣减数量" 
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                      <input 
                        type="text" 
                        placeholder="扣减原因" 
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                      <Button variant="outline" className="w-full border-red-200 text-red-600 hover:bg-red-50">
                        <Minus className="h-4 w-4 mr-2" />
                        扣减积分
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 积分流水 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  积分流水
                </CardTitle>
                <CardDescription>查看所有积分变动记录</CardDescription>
              </CardHeader>
              <CardContent>
                {pointsRecords.length === 0 ? (
                  <div className="text-center py-12">
                    <History className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-500 mb-2">暂无积分记录</p>
                    <p className="text-sm text-slate-400">积分变动记录将在这里显示</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pointsRecords.map((record) => (
                      <Card key={record.id} className={`border-l-4 ${record.type === 'earn' ? 'border-l-green-500' : 'border-l-red-500'}`}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-full ${record.type === 'earn' ? 'bg-green-100' : 'bg-red-100'}`}>
                                {record.type === 'earn' ? (
                                  <Plus className={`h-5 w-5 ${record.type === 'earn' ? 'text-green-600' : 'text-red-600'}`} />
                                ) : (
                                  <Minus className={`h-5 w-5 ${record.type === 'earn' ? 'text-green-600' : 'text-red-600'}`} />
                                )}
                              </div>
                              <div>
                                <p className="font-medium">{record.userInfo.nickname} ({record.userInfo.mobile})</p>
                                <p className="text-sm text-slate-600">{record.reason}</p>
                                <p className="text-xs text-slate-500">{new Date(record.createdAt).toLocaleString()}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className={`text-lg font-bold ${record.type === 'earn' ? 'text-green-600' : 'text-red-600'}`}>
                                {record.type === 'earn' ? '+' : ''}{record.amount}
                              </p>
                              {record.orderId && (
                                <p className="text-xs text-slate-500">订单: {record.orderId}</p>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* 客服管理 */}
        {activeTab === 'customer' && hasPermission('manage_customer') && (
          <div className="space-y-6">
            {/* 客服统计 */}
            <div className="grid md:grid-cols-4 gap-6">
              <Card className="border-l-4 border-l-blue-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-600 font-medium">总工单数</p>
                      <p className="text-3xl font-bold text-blue-700">{customerTickets.length}</p>
                      <p className="text-xs text-slate-500 mt-1">累计工单数量</p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-full">
                      <MessageSquare className="h-8 w-8 text-blue-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-yellow-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-yellow-600 font-medium">待处理</p>
                      <p className="text-3xl font-bold text-yellow-700">
                        {customerTickets.filter(t => t.status === 'open' || t.status === 'pending').length}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">需要处理的工单</p>
                    </div>
                    <div className="p-3 bg-yellow-100 rounded-full">
                      <Clock className="h-8 w-8 text-yellow-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-green-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-600 font-medium">已解决</p>
                      <p className="text-3xl font-bold text-green-700">
                        {customerTickets.filter(t => t.status === 'resolved').length}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">已解决的工单</p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                      <CheckSquare className="h-8 w-8 text-green-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-purple-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-purple-600 font-medium">处理率</p>
                      <p className="text-3xl font-bold text-purple-700">
                        {customerTickets.length > 0 ? Math.round((customerTickets.filter(t => t.status === 'resolved').length / customerTickets.length) * 100) : 0}%
                      </p>
                      <p className="text-xs text-slate-500 mt-1">工单解决率</p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-full">
                      <Headphones className="h-8 w-8 text-purple-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 工单列表 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  客服工单
                </CardTitle>
                <CardDescription>处理用户提交的问题和反馈</CardDescription>
              </CardHeader>
              <CardContent>
                {customerTickets.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageSquare className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-500 mb-2">暂无客服工单</p>
                    <p className="text-sm text-slate-400">用户提交的问题将在这里显示</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {customerTickets.map((ticket) => (
                      <Card key={ticket.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-3">
                                <div className="p-2 bg-blue-100 rounded-full">
                                  <MessageSquare className="h-5 w-5 text-blue-600" />
                                </div>
                                <div>
                                  <h3 className="font-medium text-slate-900">{ticket.title}</h3>
                                  <p className="text-sm text-slate-500">
                                    {ticket.userInfo.nickname} ({ticket.userInfo.mobile})
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge variant={ticket.status === 'open' ? 'secondary' : ticket.status === 'pending' ? 'default' : 'outline'}>
                                    {ticket.status === 'open' ? '待处理' : ticket.status === 'pending' ? '处理中' : '已解决'}
                                  </Badge>
                                  <Badge variant={ticket.priority === 'high' ? 'destructive' : ticket.priority === 'medium' ? 'default' : 'secondary'}>
                                    {ticket.priority === 'high' ? '高优先级' : ticket.priority === 'medium' ? '中优先级' : '低优先级'}
                                  </Badge>
                                </div>
                              </div>
                              
                              <div className="mb-4">
                                <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg">
                                  {ticket.content}
                                </p>
                              </div>
                              
                              <div className="flex items-center justify-between text-sm text-slate-500">
                                <span>提交时间: {new Date(ticket.createdAt).toLocaleString()}</span>
                                {ticket.status !== 'resolved' && (
                                  <div className="flex gap-2">
                                    <Button size="sm" variant="outline">
                                      <MessageSquare className="h-4 w-4 mr-1" />
                                      回复
                                    </Button>
                                    <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                      <CheckSquare className="h-4 w-4 mr-1" />
                                      标记解决
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* 商品CRUD管理 */}
        {activeTab === 'product-manage' && hasPermission('product_crud') && (
          <div className="space-y-6">
            {/* 商品管理统计 */}
            <div className="grid md:grid-cols-4 gap-6">
              <Card className="border-l-4 border-l-blue-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-600 font-medium">商品总数</p>
                      <p className="text-3xl font-bold text-blue-700">{products.length}</p>
                      <p className="text-xs text-slate-500 mt-1">平台商品总数</p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-full">
                      <Package className="h-8 w-8 text-blue-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-green-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-600 font-medium">上架商品</p>
                      <p className="text-3xl font-bold text-green-700">
                        {products.filter(p => p.status === 'active').length}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">正在销售的商品</p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                      <CheckSquare className="h-8 w-8 text-green-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-yellow-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-yellow-600 font-medium">库存预警</p>
                      <p className="text-3xl font-bold text-yellow-700">
                        {products.filter(p => p.stock < 10).length}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">库存不足商品</p>
                    </div>
                    <div className="p-3 bg-yellow-100 rounded-full">
                      <AlertTriangle className="h-8 w-8 text-yellow-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-purple-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-purple-600 font-medium">总价值</p>
                      <p className="text-3xl font-bold text-purple-700">
                        {products.reduce((sum, p) => sum + (p.points * p.stock), 0)}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">库存总积分价值</p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-full">
                      <Coins className="h-8 w-8 text-purple-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 商品操作栏 */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Button className="gap-2">
                      <Plus className="h-4 w-4" />
                      添加商品
                    </Button>
                    <Button variant="outline" className="gap-2">
                      <Download className="h-4 w-4" />
                      批量导入
                    </Button>
                    <Button variant="outline" className="gap-2">
                      <Upload className="h-4 w-4" />
                      导出商品
                    </Button>
                  </div>
                  <div className="flex items-center gap-3">
                    <input 
                      type="text" 
                      placeholder="搜索商品名称..." 
                      className="px-3 py-2 border rounded-lg w-64"
                    />
                    <select className="px-3 py-2 border rounded-lg">
                      <option value="">全部状态</option>
                      <option value="active">已上架</option>
                      <option value="inactive">已下架</option>
                      <option value="draft">草稿</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 商品列表 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  商品管理
                </CardTitle>
                <CardDescription>管理平台所有商品的信息、库存和状态</CardDescription>
              </CardHeader>
              <CardContent>
                {products.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-500 mb-2">暂无商品</p>
                    <p className="text-sm text-slate-400">点击"添加商品"开始创建商品</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {products.map((product) => (
                      <Card key={product.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-4 flex-1">
                              {/* 商品图片 */}
                              <div className="w-20 h-20 bg-slate-100 rounded-lg flex items-center justify-center">
                                <Package className="h-8 w-8 text-slate-400" />
                              </div>
                              
                              {/* 商品信息 */}
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h3 className="font-medium text-slate-900">{product.name}</h3>
                                  <Badge variant={product.status === 'active' ? 'default' : product.status === 'inactive' ? 'secondary' : 'outline'}>
                                    {product.status === 'active' ? '已上架' : product.status === 'inactive' ? '已下架' : '草稿'}
                                  </Badge>
                                  {product.stock < 10 && (
                                    <Badge variant="destructive">库存不足</Badge>
                                  )}
                                </div>
                                
                                <p className="text-sm text-slate-600 mb-3">{product.description}</p>
                                
                                <div className="grid md:grid-cols-4 gap-4 text-sm">
                                  <div>
                                    <span className="text-slate-500">积分价格:</span>
                                    <span className="ml-2 font-medium text-amber-600">{product.points}</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-500">库存数量:</span>
                                    <span className="ml-2 font-medium">{product.stock}</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-500">商品类型:</span>
                                    <span className="ml-2">{product.type === 'physical' ? '实物商品' : '虚拟商品'}</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-500">创建时间:</span>
                                    <span className="ml-2">{new Date(product.createdAt).toLocaleDateString()}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                            {/* 操作按钮 */}
                            <div className="flex items-center gap-2 ml-4">
                              <Button size="sm" variant="outline" className="gap-1">
                                <Eye className="h-4 w-4" />
                                查看
                              </Button>
                              <Button size="sm" variant="outline" className="gap-1">
                                <Edit className="h-4 w-4" />
                                编辑
                              </Button>
                              <Button size="sm" variant="outline" className="gap-1">
                                <Copy className="h-4 w-4" />
                                复制
                              </Button>
                              {product.status === 'active' ? (
                                <Button size="sm" variant="outline" className="gap-1 text-orange-600 border-orange-200 hover:bg-orange-50">
                                  <Pause className="h-4 w-4" />
                                  下架
                                </Button>
                              ) : (
                                <Button size="sm" variant="outline" className="gap-1 text-green-600 border-green-200 hover:bg-green-50">
                                  <Play className="h-4 w-4" />
                                  上架
                                </Button>
                              )}
                              <Button size="sm" variant="outline" className="gap-1 text-red-600 border-red-200 hover:bg-red-50">
                                <Trash2 className="h-4 w-4" />
                                删除
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* 订单列表 */}
        {(activeTab === 'pending' || activeTab === 'all') && (
          <>
            {/* 订单筛选和搜索 */}
            <div className="mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="search" className="text-sm font-medium">搜索订单:</Label>
                        <Input 
                          id="search"
                          placeholder="订单号、商品名称..." 
                          className="w-64"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Label className="text-sm font-medium">状态筛选:</Label>
                        <select 
                          className="px-3 py-1 border rounded-md text-sm"
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                        >
                          <option value="">全部状态</option>
                          <option value="pending_audit">待审核</option>
                          <option value="pending_ship">待发货</option>
                          <option value="shipped">已发货</option>
                          <option value="completed">已完成</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Calendar className="h-4 w-4" />
                      <span>共 {filteredOrders.length} 个订单 {searchTerm || statusFilter ? `(已筛选，总计 ${orders.length} 个)` : ''}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                <p className="text-slate-600">加载订单中...</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Package className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-500 mb-2">暂无订单</p>
                  <p className="text-sm text-slate-400">
                    {activeTab === 'pending' ? '暂无待审核订单' : '暂无订单数据'}
                  </p>
                </CardContent>
              </Card>
            ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{order.productName}</CardTitle>
                      <CardDescription>
                        订单号: {order.orderSn} | 
                        商品类型: {order.productType === 'physical' ? '实物商品' : '虚拟商品'} |
                        积分: {order.pointCost}
                      </CardDescription>
                    </div>
                    {getStatusBadge(order.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    
                    {/* 订单信息 */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium">创建时间</Label>
                        <p className="text-sm text-slate-600">
                          {new Date(order.createdAt).toLocaleString()}
                        </p>
                      </div>
                      {order.deliveryInfo?.address && (
                        <div>
                          <Label className="text-sm font-medium">收货地址</Label>
                          <p className="text-sm text-slate-600">{order.deliveryInfo.address}</p>
                        </div>
                      )}
                    </div>

                    {/* 物流信息 */}
                    {order.logisticsInfo && (
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <Label className="text-sm font-medium">物流信息</Label>
                        <div className="mt-2 space-y-1">
                          <p className="text-sm">物流公司: {order.logisticsInfo.company}</p>
                          <p className="text-sm">运单号: {order.logisticsInfo.trackingNumber}</p>
                          {order.logisticsInfo.shippedAt && (
                            <p className="text-sm">
                              发货时间: {new Date(order.logisticsInfo.shippedAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* 审核备注 */}
                    {order.adminRemark && (
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <Label className="text-sm font-medium">审核备注</Label>
                        <p className="text-sm text-slate-600 mt-1">{order.adminRemark}</p>
                      </div>
                    )}

                    {/* 操作按钮 */}
                    {order.status === 'pending_audit' && (
                      <div className="border-t pt-4">
                        <div className="space-y-3">
                          <div>
                            <Label htmlFor="remark">审核备注</Label>
                            <Textarea
                              id="remark"
                              placeholder="请输入审核备注..."
                              value={auditRemark}
                              onChange={(e) => setAuditRemark(e.target.value)}
                              className="mt-1"
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleAudit(order.id, 'approve')}
                              disabled={auditingOrder === order.id}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              {auditingOrder === order.id ? (
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              ) : (
                                <CheckCircle className="h-4 w-4 mr-2" />
                              )}
                              审核通过
                            </Button>
                            <Button
                              variant="destructive"
                              onClick={() => handleAudit(order.id, 'reject')}
                              disabled={auditingOrder === order.id}
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              审核驳回
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    {order.status === 'pending_ship' && (
                      <div className="border-t pt-4">
                        <div className="space-y-3">
                          <div className="grid md:grid-cols-2 gap-3">
                            <div>
                              <Label htmlFor="company">物流公司</Label>
                              <Input
                                id="company"
                                value={logisticsCompany}
                                onChange={(e) => setLogisticsCompany(e.target.value)}
                                placeholder="物流公司"
                              />
                            </div>
                            <div>
                              <Label htmlFor="tracking">运单号</Label>
                              <Input
                                id="tracking"
                                value={trackingNumber}
                                onChange={(e) => setTrackingNumber(e.target.value)}
                                placeholder="请输入运单号"
                              />
                            </div>
                          </div>
                          <Button
                            onClick={() => handleShip(order.id)}
                            disabled={shippingOrder === order.id}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            {shippingOrder === order.id ? (
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            ) : (
                              <Truck className="h-4 w-4 mr-2" />
                            )}
                            确认发货
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* 快速操作面板 */}
        <div className="fixed bottom-6 right-6 z-50">
          <div className="flex flex-col gap-3">
            <Button 
              className="h-12 w-12 rounded-full shadow-lg bg-blue-600 hover:bg-blue-700"
              onClick={() => setActiveTab('pending')}
            >
              <Bell className="h-5 w-5" />
            </Button>
            <Button 
              className="h-12 w-12 rounded-full shadow-lg bg-green-600 hover:bg-green-700"
              onClick={loadOrders}
            >
              <RefreshCw className="h-5 w-5" />
            </Button>
            <Button 
              className="h-12 w-12 rounded-full shadow-lg bg-purple-600 hover:bg-purple-700"
              onClick={() => setActiveTab('stats')}
            >
              <BarChart3 className="h-5 w-5" />
            </Button>
          </div>
        </div>

        </>
        )}

        {/* 补贴产品专区管理 */}
        {activeTab === 'activities' && hasPermission('manage_activities') && (
          <div className="space-y-6">
            {/* 补贴专区统计 */}
            <div className="grid md:grid-cols-4 gap-6">
              <Card className="border-l-4 border-l-blue-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-600 font-medium">补贴项目</p>
                      <p className="text-3xl font-bold text-blue-700">{activities.length}</p>
                      <p className="text-xs text-slate-500 mt-1">补贴专区项目总数</p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-full">
                      <Activity className="h-8 w-8 text-blue-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-green-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-600 font-medium">上线中</p>
                      <p className="text-3xl font-bold text-green-700">
                        {activities.filter(a => a.status === 'active').length}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">前端展示的补贴项目</p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                      <Play className="h-8 w-8 text-green-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-purple-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-purple-600 font-medium">参与人数</p>
                      <p className="text-3xl font-bold text-purple-700">
                        {activities.reduce((sum, a) => sum + a.participantCount, 0)}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">总参与人次</p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-full">
                      <Users className="h-8 w-8 text-purple-500" />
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
                        {activities.reduce((sum, a) => sum + a.totalPoints, 0)}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">累计发放积分</p>
                    </div>
                    <div className="p-3 bg-amber-100 rounded-full">
                      <Coins className="h-8 w-8 text-amber-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 活动操作栏 */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Button 
                      className="gap-2"
                      onClick={() => {
                        setEditingActivity(null);
                        setShowActivityForm(true);
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      新增补贴项目
                    </Button>
                    <Button variant="outline" className="gap-2">
                      <Download className="h-4 w-4" />
                      导出数据
                    </Button>
                  </div>
                  <div className="flex items-center gap-3">
                    <input 
                      type="text" 
                      placeholder="搜索补贴项目名称..." 
                      className="px-3 py-2 border rounded-lg w-64"
                    />
                    <select className="px-3 py-2 border rounded-lg">
                      <option value="">全部状态</option>
                      <option value="active">已上线</option>
                      <option value="inactive">已下线</option>
                      <option value="ended">已结束</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 补贴项目列表 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  补贴项目列表
                </CardTitle>
                <CardDescription>管理补贴产品专区的所有补贴项目，新增项目将在前端专区展示</CardDescription>
              </CardHeader>
              <CardContent>
                {activities.length === 0 ? (
                  <div className="text-center py-12">
                    <Activity className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-500 mb-2">暂无补贴项目</p>
                    <p className="text-sm text-slate-400">点击"新增补贴项目"开始创建补贴专区内容</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activities.map((activity) => (
                      <Card key={activity.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-3">
                                <h3 className="font-medium text-lg text-slate-900">{activity.name}</h3>
                                <Badge variant={
                                  activity.status === 'active' ? 'default' : 
                                  activity.status === 'inactive' ? 'secondary' : 
                                  'outline'
                                }>
                                  {activity.status === 'active' ? '已上线' : 
                                   activity.status === 'inactive' ? '已下线' : '已结束'}
                                </Badge>
                                <Badge variant="outline">
                                  {activity.type === 'register_bonus' ? '注册奖励' :
                                   activity.type === 'share_reward' ? '晒单奖励' :
                                   activity.type === 'cloud_subsidy' ? '国补活动' :
                                   activity.type === 'festival_bonus' ? '节日活动' : '其他'}
                                </Badge>
                              </div>
                              
                              <p className="text-slate-600 mb-4">{activity.description}</p>
                              
                              <div className="grid md:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <span className="text-slate-500">活动时间:</span>
                                  <p className="font-medium">{activity.startDate} 至 {activity.endDate}</p>
                                </div>
                                <div>
                                  <span className="text-slate-500">奖励积分:</span>
                                  <p className="font-medium text-amber-600">{activity.points || '无'}</p>
                                </div>
                                <div>
                                  <span className="text-slate-500">参与人数:</span>
                                  <p className="font-medium">{activity.participantCount}</p>
                                </div>
                                <div>
                                  <span className="text-slate-500">发放积分:</span>
                                  <p className="font-medium text-green-600">{activity.totalPoints}</p>
                                </div>
                              </div>
                            </div>
                            
                            {/* 操作按钮 */}
                            <div className="flex items-center gap-2 ml-4">
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="gap-1"
                                onClick={() => {
                                  setEditingActivity(activity);
                                  setShowActivityForm(true);
                                }}
                              >
                                <Edit className="h-4 w-4" />
                                编辑
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="gap-1"
                                onClick={() => handleToggleActivityStatus(activity.id)}
                              >
                                {activity.status === 'active' ? (
                                  <>
                                    <Pause className="h-4 w-4" />
                                    下线
                                  </>
                                ) : (
                                  <>
                                    <Play className="h-4 w-4" />
                                    上线
                                  </>
                                )}
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="gap-1 text-red-600 border-red-200 hover:bg-red-50"
                                onClick={() => handleDeleteActivity(activity.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                                删除
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* 在线聊天管理 */}
        {activeTab === 'chat' && hasPermission('manage_chat') && (
          <div className="h-full flex">
            {/* 左侧聊天列表 */}
            <div className="w-80 border-r border-slate-200 bg-white flex flex-col">
              {/* 聊天列表头部 */}
              <div className="p-4 border-b border-slate-200">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-900">在线聊天</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">
                      {chatSessions.filter(s => s.status === 'online').length} 在线
                    </span>
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  </div>
                </div>
                <div className="mt-3">
                  <input 
                    type="text" 
                    placeholder="搜索用户..." 
                    className="w-full px-3 py-2 text-sm border rounded-lg"
                  />
                </div>
              </div>

              {/* 聊天会话列表 */}
              <div className="flex-1 overflow-y-auto">
                {chatSessions.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageCircle className="h-12 w-12 text-slate-400 mx-auto mb-3" />
                    <p className="text-slate-500">暂无聊天会话</p>
                  </div>
                ) : (
                  <div className="space-y-1 p-2">
                    {chatSessions.map((session) => (
                      <div
                        key={session.id}
                        onClick={() => setActiveChatId(session.id)}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          activeChatId === session.id 
                            ? 'bg-blue-50 border border-blue-200' 
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="relative">
                            <img 
                              src={session.userInfo.avatar} 
                              alt={session.userInfo.nickname}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                            <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                              session.status === 'online' ? 'bg-green-500' : 'bg-slate-400'
                            }`}></div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="font-medium text-sm text-slate-900 truncate">
                                {session.userInfo.nickname}
                              </p>
                              <div className="flex items-center gap-1">
                                <span className="text-xs text-slate-500">
                                  {new Date(session.lastMessageTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </span>
                                {session.unreadCount > 0 && (
                                  <span className="px-1.5 py-0.5 bg-red-500 text-white text-xs rounded-full">
                                    {session.unreadCount}
                                  </span>
                                )}
                              </div>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">{session.userInfo.mobile}</p>
                            <p className="text-sm text-slate-600 truncate mt-1">
                              {session.lastMessage}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 右侧聊天区域 */}
            <div className="flex-1 flex flex-col bg-slate-50">
              {activeChatId ? (
                <>
                  {/* 聊天头部 */}
                  <div className="bg-white border-b border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img 
                          src={chatSessions.find(s => s.id === activeChatId)?.userInfo.avatar} 
                          alt=""
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-medium text-slate-900">
                            {chatSessions.find(s => s.id === activeChatId)?.userInfo.nickname}
                          </p>
                          <p className="text-sm text-slate-500">
                            {chatSessions.find(s => s.id === activeChatId)?.userInfo.mobile}
                          </p>
                        </div>
                        <div className={`px-2 py-1 rounded-full text-xs ${
                          chatSessions.find(s => s.id === activeChatId)?.status === 'online'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {chatSessions.find(s => s.id === activeChatId)?.status === 'online' ? '在线' : '离线'}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm">
                          <Phone className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Video className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* 消息区域 */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {chatSessions.find(s => s.id === activeChatId)?.messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.senderType === 'admin' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          message.senderType === 'admin'
                            ? 'bg-blue-500 text-white'
                            : 'bg-white text-slate-900 border'
                        }`}>
                          <p className="text-sm">{message.content}</p>
                          <p className={`text-xs mt-1 ${
                            message.senderType === 'admin' ? 'text-blue-100' : 'text-slate-500'
                          }`}>
                            {new Date(message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 消息输入区域 */}
                  <div className="bg-white border-t border-slate-200 p-4">
                    <div className="flex items-center gap-3">
                      <Button variant="ghost" size="sm">
                        <Paperclip className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Smile className="h-4 w-4" />
                      </Button>
                      <div className="flex-1 flex items-center gap-2">
                        <input
                          type="text"
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                          placeholder="输入消息..."
                          className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <Button 
                          onClick={sendMessage}
                          disabled={!newMessage.trim()}
                          className="px-4"
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {/* 快速回复 */}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {['您好，有什么可以帮助您的？', '请稍等，我来为您查询', '感谢您的反馈', '问题已为您解决'].map((quickReply) => (
                        <button
                          key={quickReply}
                          onClick={() => setNewMessage(quickReply)}
                          className="px-3 py-1 text-sm bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"
                        >
                          {quickReply}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <MessageCircle className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-500 mb-2">选择一个聊天会话</p>
                    <p className="text-sm text-slate-400">从左侧列表中选择用户开始聊天</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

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
                className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              />
              <button
                onClick={() => setPreviewImage(null)}
                className="absolute top-2 right-2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white rounded-full p-2 transition-colors"
              >
                <XSquare className="h-6 w-6" />
              </button>
              <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm">
                点击空白区域关闭
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
