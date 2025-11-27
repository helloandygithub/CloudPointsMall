import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { API_ENDPOINTS, apiGet, apiPut } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  ShoppingBag, 
  Package, 
  Settings,
  LogOut,
  Search,
  CheckCircle,
  XCircle,
  Truck,
  Plus,
  MoreHorizontal,
  Filter,
  MessageSquare,
  Send,
  CheckCheck,
  Clock,
  User as UserIcon,
  Pencil,
  Trash2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MOCK_USER, SUBSIDY_APPLICATIONS, PRODUCTS, User } from "@/lib/mockData";

// 真实订单类型定义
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

// Extended Mock Data for Admin View
const MOCK_USERS_LIST: User[] = [
  MOCK_USER,
  {
    id: "u2",
    mobile: "13900139000",
    nickname: "李思思",
    avatar: "",
    point_balance: 500,
    status: "active",
    created_at: "2023-02-15",
    level: "普通会员"
  },
  {
    id: "u3",
    mobile: "13700137000",
    nickname: "王大拿",
    avatar: "",
    point_balance: 0,
    status: "disabled",
    created_at: "2023-03-10",
    level: "普通会员"
  }
];

// Mock Chat Data
const MOCK_CHATS = [
  {
    id: "c1",
    user_id: "u1",
    user_name: "陈小明",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150",
    last_message: "请问我的积分兑换什么时候发货？",
    time: "10:30",
    unread: 2,
    status: "online"
  },
  {
    id: "c2",
    user_id: "u2",
    user_name: "李思思",
    avatar: "",
    last_message: "这个国补活动的链接打不开了",
    time: "昨天",
    unread: 0,
    status: "offline"
  },
  {
    id: "c3",
    user_id: "u3",
    user_name: "王大拿",
    avatar: "",
    last_message: "好的，谢谢解答",
    time: "周一",
    unread: 0,
    status: "offline"
  }
];

const MOCK_MESSAGES = [
  { id: 1, sender: "user", text: "你好，在吗？", time: "10:28" },
  { id: 2, sender: "user", text: "请问我的积分兑换什么时候发货？", time: "10:30" },
  { id: 3, sender: "admin", text: "您好，请提供一下您的订单号，我帮您查询。", time: "10:32" }
];

// Product Form Schema
const productSchema = z.object({
  name: z.string().min(2, "商品名称至少2个字符"),
  type: z.string(),
  price_points: z.string().refine((val) => !isNaN(Number(val)), "必须是数字"),
  stock: z.string().refine((val) => !isNaN(Number(val)), "必须是数字"),
  description: z.string().optional(),
  main_image: z.string().url("请输入有效的图片链接").optional().or(z.literal("")),
});

export default function AdminDashboard() {
  const [location, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedChat, setSelectedChat] = useState(MOCK_CHATS[0]);
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const [chatInput, setChatInput] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  // 真实数据状态
  const [applications, setApplications] = useState(SUBSIDY_APPLICATIONS);
  const [adminOrders, setAdminOrders] = useState<AdminOrder[]>([]);
  const [orderStats, setOrderStats] = useState<OrderStats | null>(null);
  const [products, setProducts] = useState(PRODUCTS);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);

  const form = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      type: "1",
      price_points: "",
      stock: "",
      description: "",
      main_image: ""
    },
  });

  const onProductSubmit = (values: z.infer<typeof productSchema>) => {
    const productData = {
      ...values,
      type: parseInt(values.type),
      price_points: parseInt(values.price_points),
      stock: parseInt(values.stock),
      is_shelf: true
    };

    if (editingProduct) {
      handleEditProduct(editingProduct.id, productData);
    } else {
      handleAddProduct(productData);
    }
    setIsProductDialogOpen(false);
    form.reset();
    setEditingProduct(null);
  };

  const openAddProductDialog = () => {
    setEditingProduct(null);
    form.reset({
      name: "",
      type: "1",
      price_points: "",
      stock: "",
      description: "",
      main_image: ""
    });
    setIsProductDialogOpen(true);
  };

  const openEditProductDialog = (product: any) => {
    setEditingProduct(product);
    form.reset({
      name: product.name,
      type: product.type.toString(),
      price_points: product.price_points.toString(),
      stock: product.stock.toString(),
      description: product.description,
      main_image: product.main_image
    });
    setIsProductDialogOpen(true);
  };

  // Reset form when dialog is closed
  const handleDialogOpenChange = (open: boolean) => {
    setIsProductDialogOpen(open);
    if (!open) {
      setEditingProduct(null);
      form.reset();
    }
  };

  // Mock State for interactive updates (using different variable names to avoid conflicts)
  const [mockApplications, setMockApplications] = useState(SUBSIDY_APPLICATIONS);
  const [mockOrders, setMockOrders] = useState<any[]>([]);
  const [mockProducts, setMockProducts] = useState(PRODUCTS);

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    const newMsg = {
      id: messages.length + 1,
      sender: "admin",
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([...messages, newMsg]);
    setChatInput("");
  };

  const handleLogout = () => {
    localStorage.removeItem("cloudshare_auth"); // Or specific admin auth
    setLocation("/login");
  };

  const handleApproveApplication = (id: string) => {
    setApplications(apps => apps.map(app => 
      app.id === id ? { ...app, status: 1, audit_points: 100, audit_time: new Date().toISOString().split('T')[0] } : app
    ));
  };

  const handleRejectApplication = (id: string) => {
    setApplications(apps => apps.map(app => 
      app.id === id ? { ...app, status: 2, audit_remark: "资料不全", audit_time: new Date().toISOString().split('T')[0] } : app
    ));
  };

  const handleApproveOrder = (id: string) => {
    setMockOrders((ords: any[]) => ords.map((ord: any) => ord.id === id ? { ...ord, status: 1 } : ord));
  };

  const handleRejectOrder = (id: string) => {
    setMockOrders((ords: any[]) => ords.map((ord: any) => ord.id === id ? { ...ord, status: 4 } : ord));
  };

  const handleShipOrder = (id: string, isVirtual: boolean) => {
    const logisticsInfo = isVirtual 
      ? { status_msg: "已通过邮件/短信发送卡密", card_info: "CARD-1234-5678-9012" }
      : { company: "顺丰速运", tracking_no: "SF1234567890" };

    setMockOrders((ords: any[]) => ords.map((ord: any) => ord.id === id ? { ...ord, status: 2, logistics_info: logisticsInfo } : ord));
  };

  const handleAddProduct = (newProduct: any) => {
    setMockProducts((prods: any[]) => [...prods, { ...newProduct, id: `p${prods.length + 1}`, created_at: new Date().toISOString().split('T')[0] }]);
  };

  const handleEditProduct = (id: string, updatedProduct: any) => {
    setMockProducts((prods: any[]) => prods.map((p: any) => p.id === id ? { ...p, ...updatedProduct } : p));
  };

  const handleDeleteProduct = (id: string) => {
    setMockProducts((prods: any[]) => prods.filter((p: any) => p.id !== id));
  };

  const handleToggleShelf = (id: string) => {
    setMockProducts((prods: any[]) => prods.map((p: any) => p.id === id ? { ...p, is_shelf: !p.is_shelf } : p));
  };

  const getStatusBadge = (status: number, type: 'app' | 'order') => {
    if (type === 'app') {
      switch(status) {
        case 0: return <Badge variant="outline" className="bg-yellow-50 text-yellow-600 border-yellow-200">待审核</Badge>;
        case 1: return <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">已通过</Badge>;
        case 2: return <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200">已驳回</Badge>;
        default: return <Badge variant="outline">未知</Badge>;
      }
    } else {
      switch(status) {
        case 0: return <Badge variant="outline" className="bg-yellow-50 text-yellow-600 border-yellow-200">待审核</Badge>;
        case 1: return <Badge variant="outline" className="bg-orange-50 text-orange-600 border-orange-200">待发货</Badge>;
        case 2: return <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">已发货</Badge>;
        case 3: return <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">已完成</Badge>;
        case 4: return <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200">已驳回</Badge>;
        default: return <Badge variant="outline">未知</Badge>;
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col fixed h-full z-20">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2 text-white font-bold text-xl">
            <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
              <Settings className="h-5 w-5 text-white" />
            </div>
            云享后台
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === "dashboard" ? "bg-primary text-white" : "hover:bg-slate-800"}`}
          >
            <LayoutDashboard className="h-5 w-5" />
            仪表盘
          </button>
          <button 
            onClick={() => setActiveTab("users")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === "users" ? "bg-primary text-white" : "hover:bg-slate-800"}`}
          >
            <Users className="h-5 w-5" />
            用户管理
          </button>
          <button 
            onClick={() => setActiveTab("applications")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === "applications" ? "bg-primary text-white" : "hover:bg-slate-800"}`}
          >
            <FileText className="h-5 w-5" />
            审核管理
            {applications.filter(a => a.status === 0).length > 0 && (
              <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                {applications.filter(a => a.status === 0).length}
              </span>
            )}
          </button>
          <button 
            onClick={() => setActiveTab("orders")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === "orders" ? "bg-primary text-white" : "hover:bg-slate-800"}`}
          >
            <ShoppingBag className="h-5 w-5" />
            订单交付
            {mockOrders.filter(o => o.status === 1).length > 0 && (
              <span className="ml-auto bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">
                {mockOrders.filter(o => o.status === 1).length}
              </span>
            )}
          </button>
          <button 
            onClick={() => setActiveTab("products")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === "products" ? "bg-primary text-white" : "hover:bg-slate-800"}`}
          >
            <Package className="h-5 w-5" />
            商品库管理
            <span className="ml-auto bg-slate-700 text-slate-300 text-xs px-2 py-0.5 rounded-full">
              {mockProducts.length}
            </span>
          </button>
          <button 
            onClick={() => setActiveTab("service")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === "service" ? "bg-primary text-white" : "hover:bg-slate-800"}`}
          >
            <MessageSquare className="h-5 w-5" />
            在线客服
            {MOCK_CHATS.reduce((acc, chat) => acc + chat.unread, 0) > 0 && (
              <span className="ml-auto bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full">
                {MOCK_CHATS.reduce((acc, chat) => acc + chat.unread, 0)}
              </span>
            )}
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <LogOut className="h-5 w-5" />
            退出登录
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8 overflow-y-auto h-screen">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {activeTab === 'dashboard' && '仪表盘概览'}
              {activeTab === 'users' && '用户管理'}
              {activeTab === 'applications' && '积分审核管理'}
              {activeTab === 'orders' && '订单交付管理'}
              {activeTab === 'products' && '商品库管理'}
              {activeTab === 'service' && '在线客服中心'}
            </h1>
            <p className="text-slate-500 mt-1">欢迎回来，管理员 Admin</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input className="pl-9 w-64 bg-white" placeholder="全局搜索..." />
            </div>
            <Avatar>
              <AvatarFallback className="bg-primary text-white">AD</AvatarFallback>
            </Avatar>
          </div>
        </header>

        {/* Dashboard Content */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm font-medium text-slate-500">总用户数</p>
                    <Users className="h-5 w-5 text-blue-500" />
                  </div>
                  <h3 className="text-3xl font-bold text-slate-900">{MOCK_USERS_LIST.length}</h3>
                  <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" /> 本周新增 12 人
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm font-medium text-slate-500">待审核申请</p>
                    <FileText className="h-5 w-5 text-yellow-500" />
                  </div>
                  <h3 className="text-3xl font-bold text-slate-900">{applications.filter(a => a.status === 0).length}</h3>
                  <p className="text-xs text-slate-500 mt-2">
                    需尽快处理
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm font-medium text-slate-500">待发货订单</p>
                    <ShoppingBag className="h-5 w-5 text-orange-500" />
                  </div>
                  <h3 className="text-3xl font-bold text-slate-900">{mockOrders.filter(o => o.status === 1).length}</h3>
                  <p className="text-xs text-slate-500 mt-2">
                    库存充足
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm font-medium text-slate-500">今日发放积分</p>
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  </div>
                  <h3 className="text-3xl font-bold text-slate-900">5,400</h3>
                  <p className="text-xs text-slate-500 mt-2">
                    较昨日 +12%
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>最新待办事项</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockApplications.filter((a: any) => a.status === 0).slice(0, 2).map((app: any) => (
                      <div key={app.id} className="flex items-center justify-between p-4 border rounded-lg bg-white">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                            <FileText className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">积分申请 #{app.id}</p>
                            <p className="text-xs text-slate-500">{app.activity_type === 1 ? '链接下单' : '晒单截图'} · {app.created_at}</p>
                          </div>
                        </div>
                        <Button size="sm" variant="outline" onClick={() => setActiveTab("applications")}>去审核</Button>
                      </div>
                    ))}
                    {mockOrders.filter(o => o.status === 1).slice(0, 3).map(order => (
                      <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg bg-white">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center">
                            <Package className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">发货提醒 #{order.order_sn}</p>
                            <p className="text-xs text-slate-500">{order.product_name} · {order.created_at}</p>
                          </div>
                        </div>
                        <Button size="sm" variant="outline" onClick={() => setActiveTab("orders")}>去发货</Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Applications Tab */}
        {activeTab === "applications" && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>积分申请审核</CardTitle>
                <CardDescription>审核用户提交的积分获取申请（晒单、国补下单）。</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm"><Filter className="h-4 w-4 mr-2" /> 筛选</Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>申请ID</TableHead>
                    <TableHead>用户</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>凭证/单号</TableHead>
                    <TableHead>提交时间</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {applications.map((app) => (
                    <TableRow key={app.id}>
                      <TableCell className="font-medium">{app.id}</TableCell>
                      <TableCell>User_{app.user_id}</TableCell>
                      <TableCell>{app.activity_type === 1 ? '链接下单' : '晒单截图'}</TableCell>
                      <TableCell>
                        {app.activity_type === 1 ? (
                          <span className="font-mono text-xs">{app.external_order_no || '-'}</span>
                        ) : (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="link" className="p-0 h-auto text-primary">查看图片</Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>申请凭证</DialogTitle>
                              </DialogHeader>
                              <div className="grid grid-cols-2 gap-4">
                                {app.proof_imgs?.map((img, idx) => (
                                  <img key={idx} src={img} alt="proof" className="w-full h-48 object-cover rounded-lg border" />
                                ))}
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                      </TableCell>
                      <TableCell>{app.created_at}</TableCell>
                      <TableCell>{getStatusBadge(app.status, 'app')}</TableCell>
                      <TableCell className="text-right">
                        {app.status === 0 && (
                          <div className="flex justify-end gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button size="sm" variant="destructive" className="h-8">驳回</Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>驳回申请</DialogTitle>
                                  <DialogDescription>请输入驳回原因，用户将收到通知。</DialogDescription>
                                </DialogHeader>
                                <Textarea placeholder="例如：图片模糊，无法看清订单号..." />
                                <DialogFooter>
                                  <Button onClick={() => handleRejectApplication(app.id)}>确认驳回</Button>
                                </DialogFooter>
                              </DialogContent>
                            </Dialog>
                            <Button size="sm" className="h-8 bg-green-600 hover:bg-green-700" onClick={() => handleApproveApplication(app.id)}>通过</Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>订单交付管理</CardTitle>
                <CardDescription>处理用户的商品兑换订单及发货。</CardDescription>
              </div>
              <div className="flex gap-2">
                <Tabs defaultValue="all" className="w-[400px]">
                  <TabsList>
                    <TabsTrigger value="all">全部</TabsTrigger>
                    <TabsTrigger value="pending_audit">待审核</TabsTrigger>
                    <TabsTrigger value="pending_ship">待发货</TabsTrigger>
                  </TabsList>
                </Tabs>
                <Button variant="outline" size="sm"><Filter className="h-4 w-4 mr-2" /> 筛选</Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>订单号</TableHead>
                    <TableHead>商品</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>收货信息</TableHead>
                    <TableHead>消耗积分</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockOrders.map((order: any) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-xs">{order.order_sn}</TableCell>
                      <TableCell className="font-medium">{order.product_name}</TableCell>
                      <TableCell>{order.product_type === 1 ? '实物' : '虚拟'}</TableCell>
                      <TableCell className="max-w-xs truncate text-xs text-slate-500">
                        {order.delivery_info.mobile || order.delivery_info.email}
                        {order.delivery_info.address && ` | ${order.delivery_info.address}`}
                      </TableCell>
                      <TableCell>{order.point_cost}</TableCell>
                      <TableCell>{getStatusBadge(order.status, 'order')}</TableCell>
                      <TableCell className="text-right">
                        {order.status === 1 && (
                           <Dialog>
                            <DialogTrigger asChild>
                              <Button size="sm" className="h-8">发货</Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>{order.product_type === 1 ? "实物发货" : "虚拟商品交付"}</DialogTitle>
                                <DialogDescription>
                                  {order.product_type === 1 
                                    ? "请填写物流快递信息，用户将收到发货通知。" 
                                    : "请输入卡密或兑换码，将自动发送给用户。"}
                                </DialogDescription>
                              </DialogHeader>
                              
                              {order.product_type === 1 ? (
                                <div className="grid gap-4 py-4">
                                  <div className="grid grid-cols-4 items-center gap-4">
                                    <Label className="text-right">物流公司</Label>
                                    <Input id="company" placeholder="例如：顺丰速运" className="col-span-3" />
                                  </div>
                                  <div className="grid grid-cols-4 items-center gap-4">
                                    <Label className="text-right">快递单号</Label>
                                    <Input id="tracking" placeholder="SF..." className="col-span-3" />
                                  </div>
                                </div>
                              ) : (
                                <div className="grid gap-4 py-4">
                                  <div className="grid grid-cols-4 items-center gap-4">
                                    <Label className="text-right">交付方式</Label>
                                    <div className="col-span-3 flex gap-2">
                                      <Badge variant="outline">短信发送</Badge>
                                      <Badge variant="outline">邮件发送</Badge>
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-4 items-center gap-4">
                                    <Label className="text-right">卡密/内容</Label>
                                    <Textarea id="card-content" placeholder="请输入兑换码、链接或账号信息..." className="col-span-3" />
                                  </div>
                                </div>
                              )}

                              <DialogFooter>
                                <Button onClick={() => handleShipOrder(order.id, order.product_type === 2)}>
                                  {order.product_type === 1 ? "确认发货" : "确认交付"}
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        )}
                        {order.status === 0 && (
                           <div className="flex justify-end gap-2">
                             <Dialog>
                                <DialogTrigger asChild>
                                  <Button size="sm" variant="destructive" className="h-8">驳回</Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>驳回兑换</DialogTitle>
                                    <DialogDescription>驳回后积分将自动退还给用户。</DialogDescription>
                                  </DialogHeader>
                                  <Textarea placeholder="请输入驳回原因..." />
                                  <DialogFooter>
                                    <Button onClick={() => handleRejectOrder(order.id)}>确认驳回</Button>
                                  </DialogFooter>
                                </DialogContent>
                              </Dialog>
                              <Button size="sm" variant="outline" className="h-8 bg-green-600 text-white hover:bg-green-700 hover:text-white border-transparent" onClick={() => handleApproveOrder(order.id)}>通过</Button>
                           </div>
                        )}
                        {order.status >= 2 && (
                          <Button size="sm" variant="ghost" className="h-8" disabled>查看详情</Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}


        {/* Users Tab */}
        {activeTab === "users" && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>用户管理</CardTitle>
                <CardDescription>查看平台注册用户及积分情况。</CardDescription>
              </div>
              <div className="flex gap-2">
                <Input placeholder="搜索手机号/昵称" className="w-64 h-9" />
              </div>
            </CardHeader>
            <CardContent>
               <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>用户ID</TableHead>
                    <TableHead>基本信息</TableHead>
                    <TableHead>手机号</TableHead>
                    <TableHead>当前积分</TableHead>
                    <TableHead>注册时间</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MOCK_USERS_LIST.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-mono text-xs">{user.id}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={user.avatar} />
                            <AvatarFallback>{user.nickname.slice(0,2)}</AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{user.nickname}</span>
                        </div>
                      </TableCell>
                      <TableCell>{user.mobile}</TableCell>
                      <TableCell className="font-bold text-amber-600">{user.point_balance}</TableCell>
                      <TableCell>{user.created_at}</TableCell>
                      <TableCell>
                        {user.status === 'active' ? (
                           <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">正常</Badge>
                        ) : (
                           <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200">禁用</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" className="h-8 text-blue-600">详情</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Products Tab */}
        {activeTab === "products" && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>商品库管理</CardTitle>
                <CardDescription>管理积分商城的商品信息、库存及上架状态。</CardDescription>
              </div>
              <div className="flex gap-2">
                <Dialog open={isProductDialogOpen} onOpenChange={handleDialogOpenChange}>
                  <DialogTrigger asChild>
                    <Button onClick={openAddProductDialog}><Plus className="h-4 w-4 mr-2" /> 新增商品</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                      <DialogTitle>{editingProduct ? "编辑商品" : "新增商品"}</DialogTitle>
                      <DialogDescription>
                        {editingProduct ? "修改现有商品信息。" : "添加一个新的商品到积分商城。"}
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onProductSubmit)} className="space-y-4">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>商品名称</FormLabel>
                              <FormControl>
                                <Input placeholder="请输入商品名称" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>商品类型</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="选择类型" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="1">实物商品</SelectItem>
                                    <SelectItem value="2">虚拟商品</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="price_points"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>兑换积分</FormLabel>
                                <FormControl>
                                  <Input type="number" placeholder="所需积分" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="stock"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>库存数量</FormLabel>
                                <FormControl>
                                  <Input type="number" placeholder="库存" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="main_image"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>图片链接</FormLabel>
                                <FormControl>
                                  <Input placeholder="https://..." {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={form.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>商品描述</FormLabel>
                              <FormControl>
                                <Textarea placeholder="请输入商品描述..." {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <DialogFooter>
                          <Button type="submit">保存商品</Button>
                        </DialogFooter>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>商品ID</TableHead>
                    <TableHead>商品信息</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>积分价格</TableHead>
                    <TableHead>库存</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-mono text-xs">{product.id}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded bg-slate-100 overflow-hidden">
                            <img src={product.main_image} alt={product.name} className="h-full w-full object-cover" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{product.name}</p>
                            <p className="text-xs text-slate-500 truncate max-w-[200px]">{product.description}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {product.type === 1 ? (
                          <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">实物</Badge>
                        ) : (
                          <Badge variant="outline" className="bg-purple-50 text-purple-600 border-purple-200">虚拟</Badge>
                        )}
                      </TableCell>
                      <TableCell className="font-bold text-orange-600">{product.price_points}</TableCell>
                      <TableCell>
                        <span className={`${product.stock < 10 ? 'text-red-500 font-bold' : ''}`}>{product.stock}</span>
                      </TableCell>
                      <TableCell>
                        {product.is_shelf ? (
                           <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">上架中</Badge>
                        ) : (
                           <Badge variant="outline" className="bg-slate-50 text-slate-500 border-slate-200">已下架</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>操作</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => openEditProductDialog(product)}>
                              <Pencil className="mr-2 h-4 w-4" /> 编辑商品
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleToggleShelf(product.id)}>
                              {product.is_shelf ? (
                                <>
                                  <XCircle className="mr-2 h-4 w-4 text-red-500" /> 下架商品
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="mr-2 h-4 w-4 text-green-500" /> 上架商品
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleDeleteProduct(product.id)} className="text-red-600">
                              <Trash2 className="mr-2 h-4 w-4" /> 删除商品
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Customer Service Tab */}
        {activeTab === "service" && (
          <div className="grid grid-cols-12 gap-6 h-[calc(100vh-180px)]">
            {/* Chat List */}
            <Card className="col-span-4 flex flex-col h-full">
              <CardHeader className="pb-4 border-b">
                <CardTitle className="text-lg">会话列表</CardTitle>
                <div className="relative mt-2">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input className="pl-8 bg-slate-50" placeholder="搜索用户..." />
                </div>
              </CardHeader>
              <CardContent className="p-0 flex-1 overflow-y-auto">
                {MOCK_CHATS.map((chat) => (
                  <div 
                    key={chat.id} 
                    onClick={() => setSelectedChat(chat)}
                    className={`flex items-start gap-3 p-4 border-b cursor-pointer hover:bg-slate-50 transition-colors ${selectedChat.id === chat.id ? 'bg-blue-50 hover:bg-blue-50' : ''}`}
                  >
                    <div className="relative">
                      <Avatar>
                        <AvatarImage src={chat.avatar} />
                        <AvatarFallback>{chat.user_name.slice(0,2)}</AvatarFallback>
                      </Avatar>
                      {chat.status === 'online' && (
                        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-white"></span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <h4 className="font-medium text-slate-900 truncate">{chat.user_name}</h4>
                        <span className="text-xs text-slate-400">{chat.time}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-slate-500 truncate max-w-[140px]">{chat.last_message}</p>
                        {chat.unread > 0 && (
                          <Badge className="h-5 min-w-[20px] px-1 flex items-center justify-center bg-red-500 hover:bg-red-600 rounded-full">{chat.unread}</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Chat Window */}
            <Card className="col-span-8 flex flex-col h-full">
              {/* Chat Header */}
              <div className="p-4 border-b flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={selectedChat.avatar} />
                    <AvatarFallback>{selectedChat.user_name.slice(0,2)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-bold text-slate-900">{selectedChat.user_name}</h3>
                    <div className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${selectedChat.status === 'online' ? 'bg-green-500' : 'bg-slate-300'}`}></span>
                      <span className="text-xs text-slate-500">{selectedChat.status === 'online' ? '在线' : '离线'}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <CheckCheck className="h-4 w-4 mr-2" /> 结束会话
                  </Button>
                  <Button variant="ghost" size="icon">
                    <MoreHorizontal className="h-5 w-5 text-slate-500" />
                  </Button>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex items-end gap-2 max-w-[80%] ${msg.sender === 'admin' ? 'flex-row-reverse' : 'flex-row'}`}>
                      <Avatar className="h-8 w-8 shrink-0">
                        {msg.sender === 'admin' ? (
                          <AvatarFallback className="bg-primary text-white">AD</AvatarFallback>
                        ) : (
                          <AvatarImage src={selectedChat.avatar} />
                        )}
                        {msg.sender !== 'admin' && <AvatarFallback>{selectedChat.user_name.slice(0,2)}</AvatarFallback>}
                      </Avatar>
                      <div className={`p-3 rounded-2xl shadow-sm ${
                        msg.sender === 'admin' 
                          ? 'bg-primary text-white rounded-br-none' 
                          : 'bg-white text-slate-800 rounded-bl-none'
                      }`}>
                        <p className="text-sm">{msg.text}</p>
                      </div>
                      <span className="text-xs text-slate-400 mb-1">{msg.time}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Chat Input */}
              <div className="p-4 border-t bg-white">
                <div className="flex gap-2">
                  <Input 
                    placeholder="输入回复内容..." 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    className="flex-1"
                  />
                  <Button onClick={handleSendMessage} disabled={!chatInput.trim()}>
                    <Send className="h-4 w-4 mr-2" /> 发送
                  </Button>
                </div>
                <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                  <Badge variant="outline" className="cursor-pointer hover:bg-slate-100 font-normal text-slate-500" onClick={() => setChatInput("您好，请问有什么可以帮您？")}>快捷：欢迎语</Badge>
                  <Badge variant="outline" className="cursor-pointer hover:bg-slate-100 font-normal text-slate-500" onClick={() => setChatInput("请提供一下您的订单号，我帮您查询。")}>快捷：查订单</Badge>
                  <Badge variant="outline" className="cursor-pointer hover:bg-slate-100 font-normal text-slate-500" onClick={() => setChatInput("积分兑换通常在1-3个工作日内审核。")}>快捷：审核时效</Badge>
                </div>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
