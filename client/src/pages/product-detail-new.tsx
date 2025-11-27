import { useState, useEffect } from "react";
import { useParams, useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { 
  ShoppingBag, 
  Coins, 
  Lock, 
  ArrowLeft, 
  Package, 
  Truck,
  Shield,
  Clock,
  Star,
  Loader2
} from "lucide-react";
import { API_ENDPOINTS, apiGet, apiPost } from "@/lib/api";

interface User {
  userId: string;
  mobile: string;
  nickname: string;
  pointBalance: number;
  avatar?: string;
}

interface Product {
  id: string;
  name: string;
  mainImage: string;
  type: string;
  pricePoints: number;
  stock: number;
  description: string;
  isShelf: boolean;
  categoryId: string;
  createdAt: string;
  category?: {
    id: string;
    name: string;
    sort: number;
  };
}

export default function ProductDetailNew() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [user, setUser] = useState<User | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [exchanging, setExchanging] = useState(false);

  // 加载数据
  useEffect(() => {
    const loadData = async () => {
      try {
        // 加载用户数据
        const userData = localStorage.getItem("cloudshare_user");
        if (userData) {
          setUser(JSON.parse(userData));
        } else {
          setLocation("/login");
          return;
        }

        // 加载商品详情
        if (id) {
          const productResponse = await apiGet<{status: string, data: Product}>(
            API_ENDPOINTS.products.detail(id)
          );
          
          if (productResponse.status === 'success') {
            setProduct(productResponse.data);
          } else {
            toast({
              title: "商品不存在",
              description: "该商品可能已下架或不存在",
              variant: "destructive",
            });
            setLocation("/points-mall");
          }
        }
      } catch (error) {
        console.error("Failed to load product:", error);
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

  // 兑换商品
  const handleExchange = async () => {
    if (!user || !product) return;
    
    if (user.pointBalance < product.pricePoints) {
      toast({
        title: "积分不足",
        description: `您还需要 ${product.pricePoints - user.pointBalance} 积分才能兑换此商品`,
        variant: "destructive",
      });
      return;
    }

    setExchanging(true);
    
    try {
      // 调用真实的兑换API
      const response = await apiPost<{
        status: string;
        message: string;
        data?: {
          orderId: string;
          orderSn: string;
          productName: string;
          pointsUsed: number;
          newBalance: number;
          statusText: string;
        };
      }>(API_ENDPOINTS.orders.exchange, {
        userId: user.userId,
        productId: product.id,
        quantity: 1,
        deliveryAddress: product.type === 'physical' ? "北京市朝阳区建国路88号 SOHO现代城 A座 1201室" : undefined
      });

      if (response.status === 'success' && response.data) {
        // 更新本地用户积分余额
        const updatedUser = { ...user, pointBalance: response.data.newBalance };
        localStorage.setItem("cloudshare_user", JSON.stringify(updatedUser));
        setUser(updatedUser);

        toast({
          title: "兑换成功！",
          description: `${response.data.productName} 兑换成功！消耗 ${response.data.pointsUsed} 积分，请前往订单中心查看详情。`,
        });
        
        // 跳转到用户中心的订单页面
        setTimeout(() => {
          setLocation("/user-center");
        }, 1500);
      } else {
        toast({
          title: "兑换失败",
          description: response.message || "兑换过程中出现错误",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "兑换失败",
        description: error.message || "网络错误，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setExchanging(false);
    }
  };

  // 加载状态
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-slate-600">加载商品信息中...</p>
        </div>
      </div>
    );
  }

  // 商品不存在或用户未登录
  if (!product || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 mb-4">商品信息不存在</p>
          <Button onClick={() => setLocation("/points-mall")}>返回商城</Button>
        </div>
      </div>
    );
  }

  const canAfford = user.pointBalance >= product.pricePoints;

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-12">
      <div className="container mx-auto px-4">
        
        {/* 返回按钮 */}
        <div className="mb-6">
          <Link href="/points-mall">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              返回商城
            </Button>
          </Link>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          
          {/* 商品图片 */}
          <div className="space-y-4">
            <Card className="overflow-hidden border-0 shadow-lg">
              <div className="aspect-square relative bg-white">
                <img 
                  src={product.mainImage} 
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=600&h=600&fit=crop&crop=center';
                  }}
                />
                <Badge className={`absolute top-4 left-4 ${product.type === 'virtual' ? 'bg-blue-500' : 'bg-green-500'}`}>
                  {product.type === 'virtual' ? '虚拟商品' : '实物商品'}
                </Badge>
              </div>
            </Card>
          </div>

          {/* 商品信息 */}
          <div className="space-y-6">
            
            {/* 基本信息 */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline">{product.category?.name}</Badge>
                <Badge variant={product.stock > 0 ? "default" : "destructive"}>
                  {product.stock > 0 ? `库存 ${product.stock}` : '缺货'}
                </Badge>
              </div>
              <h1 className="text-3xl font-bold text-slate-900 mb-4">{product.name}</h1>
              <p className="text-slate-600 text-lg leading-relaxed">{product.description}</p>
            </div>

            {/* 价格信息 */}
            <Card className="border-amber-200 bg-amber-50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Coins className="h-8 w-8 text-amber-500" />
                    <div>
                      <p className="text-sm text-slate-600">兑换所需积分</p>
                      <p className="text-3xl font-bold text-amber-600">{product.pricePoints}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-600">您的余额</p>
                    <p className={`text-xl font-bold ${canAfford ? 'text-green-600' : 'text-red-600'}`}>
                      {user.pointBalance}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 商品特色 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  商品保障
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <Package className="h-5 w-5 text-green-500" />
                  <span className="text-slate-700">正品保障，假一赔十</span>
                </div>
                {product.type === 'physical' && (
                  <div className="flex items-center gap-3">
                    <Truck className="h-5 w-5 text-blue-500" />
                    <span className="text-slate-700">免费配送，3-7天到货</span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-purple-500" />
                  <span className="text-slate-700">24小时客服支持</span>
                </div>
              </CardContent>
            </Card>

            {/* 兑换按钮 */}
            <div className="space-y-4">
              <Button 
                onClick={handleExchange}
                disabled={!canAfford || product.stock === 0 || exchanging}
                className={`w-full h-14 text-lg font-medium transition-all duration-300 ${
                  canAfford && product.stock > 0
                    ? 'bg-gradient-to-r from-primary to-primary/80 hover:shadow-lg hover:shadow-primary/25' 
                    : 'bg-slate-300 text-slate-500'
                }`}
              >
                {exchanging ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    兑换中...
                  </>
                ) : !canAfford ? (
                  <>
                    <Lock className="mr-2 h-5 w-5" />
                    积分不足 (缺 {product.pricePoints - user.pointBalance})
                  </>
                ) : product.stock === 0 ? (
                  <>
                    <Package className="mr-2 h-5 w-5" />
                    暂时缺货
                  </>
                ) : (
                  <>
                    <ShoppingBag className="mr-2 h-5 w-5" />
                    立即兑换
                  </>
                )}
              </Button>
              
              {!canAfford && (
                <div className="text-center">
                  <p className="text-sm text-slate-500 mb-2">积分不足？试试这些方式获取积分：</p>
                  <div className="flex gap-2 justify-center">
                    <Link href="/subsidy-zone">
                      <Button variant="outline" size="sm">国补活动</Button>
                    </Link>
                    <Link href="/share-order">
                      <Button variant="outline" size="sm">晒单有礼</Button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 商品评价区域 */}
        <div className="mt-16">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5" />
                用户评价
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="h-8 w-8 text-slate-400" />
                </div>
                <p className="text-slate-500">暂无用户评价</p>
                <p className="text-sm text-slate-400 mt-1">成为第一个评价此商品的用户</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
