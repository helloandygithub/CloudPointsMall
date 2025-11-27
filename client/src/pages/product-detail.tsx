import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  ShoppingBag, 
  Coins, 
  Lock, 
  Package, 
  Mail, 
  ArrowLeft, 
  Check, 
  ShieldCheck, 
  Truck,
  Clock,
  Loader2
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { getProductAPI, type Product } from "@/lib/productsApi";
import { getShareOrderApplicationsAPI } from '@/lib/shareOrderApi';
import { getUserCloudSubsidyApplicationsAPI } from '@/lib/cloudSubsidyApi';
import { API_ENDPOINTS, apiGet } from '@/lib/api';

interface User {
  userId: string;
  mobile: string;
  nickname: string;
  pointBalance: number;
  avatar?: string;
}

export default function ProductDetail() {
  const { id } = useParams();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedSpec, setSelectedSpec] = useState(0);
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState<any>(null);
  const [user, setUser] = useState<User | null>(null);
  const [availablePoints, setAvailablePoints] = useState(0);

  // 加载商品数据和用户积分
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // 加载用户数据
        const userData = localStorage.getItem("cloudshare_user");
        if (userData) {
          const user = JSON.parse(userData);
          setUser(user);
          
          // 加载用户积分数据
          await loadUserPoints(user.userId);
        } else {
          setLocation("/login");
          return;
        }

        // 加载商品详情
        if (id) {
          const productData = await getProductAPI(id);
          if (productData) {
            setProduct(productData);
          } else {
            toast({
              title: "商品不存在",
              description: "找不到指定的商品",
              variant: "destructive",
            });
          }
        }
      } catch (error) {
        console.error("加载商品详情失败:", error);
        toast({
          title: "加载失败",
          description: "无法加载商品信息，请稍后重试",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, setLocation, toast]);

  // 加载用户积分数据
  const loadUserPoints = async (userId: string) => {
    try {
      // 加载国补申请
      const cloudApps = await getUserCloudSubsidyApplicationsAPI(userId);
      
      // 加载晒单申请
      const shareResponse = await getShareOrderApplicationsAPI();
      const userShareApps = shareResponse.data.filter((app: any) => app.userId === userId);
      
      // 加载兑换订单
      const response = await apiGet<{status: string, data: any[], count: number}>(
        `${API_ENDPOINTS.orders.my}/${userId}`
      );
      
      // 计算可用积分
      const totalEarned = cloudApps.filter((app: any) => app.pointsAwarded).reduce((sum: number, app: any) => sum + (app.pointsAwarded || 0), 0) +
                         userShareApps.filter((app: any) => app.pointsAwarded).reduce((sum: number, app: any) => sum + (app.pointsAwarded || 0), 0);
      
      const totalConsumed = response.status === 'success' 
        ? response.data.reduce((sum: number, order: any) => sum + (order.pointCost || 0), 0)
        : 0;
      
      const available = totalEarned - totalConsumed;
      setAvailablePoints(available);
      
    } catch (error) {
      console.error("加载积分数据失败:", error);
      // 如果API失败，使用localStorage中的积分
      if (user) {
        setAvailablePoints(user.pointBalance || 0);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-slate-500">加载商品信息中...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <p className="text-slate-500 mb-4">商品不存在</p>
        <Button onClick={() => window.history.back()}>返回上一页</Button>
      </div>
    );
  }

  const canAfford = availablePoints >= product.pricePoints;

  const handleAction = () => {
    if (product.pricePoints > 0 && !canAfford) {
       toast({
        title: "积分不足",
        description: `您还需要 ${product.pricePoints - availablePoints} 积分才能兑换此商品。`,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "申请已提交",
      description: product.type === 'virtual' 
        ? "虚拟商品卡密将发送至您的手机或邮箱。" 
        : "您的申请已提交，客服将尽快联系您确认发货信息。",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 md:pb-12 pt-20 md:pt-24">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Breadcrumb / Back */}
        <div className="mb-6">
          <Button variant="ghost" size="sm" className="pl-0 hover:bg-transparent hover:text-primary" onClick={() => window.history.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回列表
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* Left: Gallery */}
          <div className="space-y-4">
             <div className="aspect-square bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 relative">
               <img 
                 src={product.mainImage} 
                 alt={product.name} 
                 className="w-full h-full object-cover"
                 onError={(e) => {
                   e.currentTarget.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop&crop=center';
                 }}
               />
               <Badge className={`absolute top-4 left-4 backdrop-blur-md text-white border-0 px-3 py-1.5 ${product.type === 'virtual' ? 'bg-blue-500/80' : 'bg-green-500/80'}`}>
                  {product.type === 'virtual' ? <Mail className="h-3 w-3 mr-1" /> : <Package className="h-3 w-3 mr-1" />}
                  {product.type === 'virtual' ? "虚拟商品" : "实物商品"}
               </Badge>
             </div>
             <div className="grid grid-cols-4 gap-4">
               {[product.mainImage, product.mainImage, product.mainImage, product.mainImage].map((img, i) => (
                 <div key={i} className="aspect-square rounded-xl overflow-hidden border-2 border-transparent hover:border-primary cursor-pointer bg-white">
                   <img src={img} className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" />
                 </div>
               ))}
             </div>
          </div>

          {/* Right: Info */}
          <div className="space-y-8">
            <div>
              <h1 className="font-heading font-bold text-3xl text-slate-900 mb-3">{product.name}</h1>
              <p className="text-slate-500 text-lg leading-relaxed">{product.description}</p>
            </div>

            {/* Price Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
               <div className="flex items-end justify-between border-b border-slate-100 pb-6">
                 <div>
                   <p className="text-sm text-slate-400 mb-1">兑换价格</p>
                   <div className="flex items-center gap-2">
                     <Coins className="h-8 w-8 text-amber-500 fill-amber-500" />
                     <span className="text-4xl font-bold text-amber-600">{product.pricePoints}</span>
                     <span className="text-lg text-slate-400 ml-1 font-medium">积分</span>
                   </div>
                 </div>
                 <div className="text-right">
                   <p className="text-sm text-slate-400 mb-1">您的积分</p>
                   <div className="flex items-center justify-end gap-1 mb-2">
                     <Coins className="h-4 w-4 text-amber-500" />
                     <span className="text-lg font-bold text-amber-600">{availablePoints}</span>
                   </div>
                   <Badge variant="outline" className="text-green-600 bg-green-50 border-green-200 px-3 py-1">
                     库存 {product.stock} 件
                   </Badge>
                 </div>
               </div>

               {/* Specs (Mock) */}
               <div>
                 <p className="text-sm font-medium text-slate-900 mb-3">选择规格</p>
                 <div className="flex flex-wrap gap-3">
                   {["默认规格", "升级版(+500积分)", "尊享版(+1000积分)"].map((spec, idx) => (
                     <button
                       key={idx}
                       onClick={() => setSelectedSpec(idx)}
                       className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                         selectedSpec === idx 
                           ? "border-primary bg-primary/5 text-primary ring-1 ring-primary" 
                           : "border-slate-200 hover:border-slate-300 text-slate-600"
                       }`}
                     >
                       {spec}
                     </button>
                   ))}
                 </div>
               </div>

               {/* Action */}
               <Button 
                  size="lg"
                  className={`w-full text-lg h-14 rounded-xl shadow-lg shadow-primary/20 ${canAfford ? 'bg-primary hover:bg-primary/90' : 'bg-slate-200 text-slate-400 hover:bg-slate-200 shadow-none'}`}
                  onClick={handleAction}
                  disabled={!canAfford}
                >
                  {canAfford ? (
                    <>
                      立即兑换
                      <ShoppingBag className="ml-2 h-5 w-5" />
                    </>
                  ) : (
                    <>
                      <Lock className="mr-2 h-5 w-5" />
                      积分不足 (缺 {product.pricePoints - availablePoints})
                    </>
                  )}
                </Button>
            </div>

            {/* Service Tags */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl">
                 <ShieldCheck className="h-5 w-5 text-green-600 mt-0.5" />
                 <div>
                   <h4 className="font-bold text-sm text-slate-900">正品保障</h4>
                   <p className="text-xs text-slate-500 mt-1">平台严格审核，确保货源真实可靠</p>
                 </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl">
                 <Truck className="h-5 w-5 text-blue-600 mt-0.5" />
                 <div>
                   <h4 className="font-bold text-sm text-slate-900">极速发货</h4>
                   <p className="text-xs text-slate-500 mt-1">审核通过后24小时内安排发货</p>
                 </div>
              </div>
            </div>

            {/* Details Text */}
            <div>
               <h3 className="font-bold text-lg mb-4">商品详情</h3>
               <div className="prose prose-slate text-slate-500 max-w-none">
                 <p>这里是商品的详细介绍文案。由于是演示数据，这里展示的是通用占位符。</p>
                 <ul className="list-disc pl-5 space-y-2 mt-2">
                   <li>产品特性一：高性能处理器，运行流畅不卡顿。</li>
                   <li>产品特性二：超长续航能力，满足全天候使用需求。</li>
                   <li>产品特性三：精湛工艺设计，外观时尚大气。</li>
                 </ul>
                 <p className="mt-4">
                   注意事项：本商品为积分兑换商品，除质量问题外不支持退换货。请在兑换前确认规格和收货信息。
                 </p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
