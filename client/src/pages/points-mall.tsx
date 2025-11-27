import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ShoppingBag, Coins, Lock, Package, Mail, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { API_ENDPOINTS, apiGet } from "@/lib/api";
import { getAvailableProducts, fetchCategoriesFromAPI, type Product, type Category } from "@/lib/productsApi";
import { getShareOrderApplicationsAPI } from '@/lib/shareOrderApi';
import { getUserCloudSubsidyApplicationsAPI } from '@/lib/cloudSubsidyApi';

interface User {
  userId: string;
  mobile: string;
  nickname: string;
  pointBalance: number;
  avatar?: string;
}

// Product和Category类型已从productsApi导入

export default function PointsMall() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  // 积分相关状态
  const [cloudApplications, setCloudApplications] = useState<any[]>([]);
  const [shareOrderApplications, setShareOrderApplications] = useState<any[]>([]);
  const [exchangeOrders, setExchangeOrders] = useState<any[]>([]);
  const [availablePoints, setAvailablePoints] = useState(0);

  // 加载积分数据
  const loadPointsData = async (userId: string) => {
    try {
      // 加载国补申请
      const cloudApps = await getUserCloudSubsidyApplicationsAPI(userId);
      setCloudApplications(cloudApps);
      
      // 加载晒单申请
      const shareResponse = await getShareOrderApplicationsAPI();
      const userShareApps = shareResponse.data.filter((app: any) => app.userId === userId);
      setShareOrderApplications(userShareApps);
      
      // 加载兑换订单
      const response = await apiGet<{status: string, data: any[], count: number}>(
        `${API_ENDPOINTS.orders.my}/${userId}`
      );
      
      if (response.status === 'success') {
        setExchangeOrders(response.data);
      }
      
      // 计算可用积分
      const totalEarned = cloudApps.filter((app: any) => app.pointsAwarded).reduce((sum: number, app: any) => sum + (app.pointsAwarded || 0), 0) +
                         userShareApps.filter((app: any) => app.pointsAwarded).reduce((sum: number, app: any) => sum + (app.pointsAwarded || 0), 0);
      
      const totalConsumed = response.status === 'success' 
        ? response.data.reduce((sum: number, order: any) => sum + (order.pointCost || 0), 0)
        : 0;
      
      const available = totalEarned - totalConsumed;
      setAvailablePoints(available);
      
      console.log('✅ 积分商城积分计算:', { totalEarned, totalConsumed, available });
      
    } catch (error) {
      console.error("❌ 加载积分数据失败:", error);
      // 如果API失败，使用localStorage中的积分
      const userData = localStorage.getItem("cloudshare_user");
      if (userData) {
        const user = JSON.parse(userData);
        setAvailablePoints(user.pointBalance || 0);
      }
    }
  };

  // 加载用户数据和商品分类
  useEffect(() => {
    const loadData = async () => {
      try {
        // 加载用户数据
        const userData = localStorage.getItem("cloudshare_user");
        if (userData) {
          const user = JSON.parse(userData);
          setUser(user);
          
          // 加载积分数据
          await loadPointsData(user.userId);
        } else {
          setLocation("/login");
          return;
        }

        // 从API加载商品分类和商品
        console.log('🔄 积分商城加载数据...');
        const [apiCategories, apiProducts] = await Promise.all([
          fetchCategoriesFromAPI(),
          getAvailableProducts()
        ]);
        
        console.log('✅ 积分商城获取到分类:', apiCategories.length);
        console.log('✅ 积分商城获取到商品:', apiProducts.length);
        
        setCategories(apiCategories);
        setProducts(apiProducts);
      } catch (error) {
        console.error("Failed to load data:", error);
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
  }, [setLocation, toast]);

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

  // 用户未登录
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 mb-4">请先登录</p>
          <Button onClick={() => setLocation("/login")}>前往登录</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-12">
      <div className="container mx-auto px-4">
        
        {/* Header with User Balance */}
        <div className="bg-slate-900 rounded-3xl p-8 mb-12 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center opacity-20" />
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
               <h1 className="font-heading font-bold text-3xl md:text-4xl mb-2">积分商城</h1>
               <p className="text-slate-300">使用积分兑换专属好礼</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 flex items-center gap-4 min-w-[250px]">
              <div className="bg-amber-400 p-3 rounded-full shadow-lg shadow-amber-400/20">
                <Coins className="h-8 w-8 text-amber-900" />
              </div>
              <div>
                <p className="text-sm text-slate-300 font-medium">可用积分</p>
                <p className="text-3xl font-bold text-amber-400">{availablePoints}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 商品分类展示 */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">商品分类</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {categories.map((category) => (
              <Card key={category.id} className="group overflow-hidden border-0 shadow-md transition-all duration-300 hover:-translate-y-1 cursor-pointer hover:shadow-xl">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Package className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg text-slate-900 mb-2 group-hover:text-primary transition-colors">
                    {category.name}
                  </h3>
                  <p className="text-sm text-slate-500">
                    浏览 {category.name} 商品
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* 热门商品展示 */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">热门商品</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.slice(0, 8).map((product) => {
              const canAfford = availablePoints >= product.pointsPrice;
              
              return (
                <Link key={product.id} href={`/product/${product.id}`}>
                  <Card className={`group overflow-hidden border-0 shadow-md transition-all duration-300 hover:-translate-y-1 cursor-pointer ${!canAfford ? 'opacity-90' : 'hover:shadow-xl'}`}>
                    <CardHeader className="p-0 relative aspect-square overflow-hidden bg-white">
                      <img 
                        src={product.mainImage} 
                        alt={product.name} 
                        className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 ${!canAfford ? 'grayscale-[0.5]' : ''}`}
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop&crop=center';
                        }}
                      />
                      <Badge className={`absolute top-4 left-4 backdrop-blur-sm text-white border-0 ${product.type === 'virtual' ? 'bg-blue-500/80' : 'bg-green-500/80'}`}>
                        {product.type === 'virtual' ? '虚拟商品' : '实物商品'}
                      </Badge>
                      {!canAfford && (
                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                          <div className="bg-black/60 backdrop-blur-sm px-4 py-2 rounded-full">
                            <Lock className="h-6 w-6 text-white" />
                          </div>
                        </div>
                      )}
                    </CardHeader>
                    <CardContent className="p-6">
                      <h3 className="font-bold text-lg text-slate-900 mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-slate-600 text-sm mb-4 line-clamp-2">
                        {product.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Coins className="h-5 w-5 text-amber-500" />
                          <span className="font-bold text-xl text-slate-900">{product.pointsPrice}</span>
                          <span className="text-slate-500 text-sm">积分</span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          库存 {product.stock}
                        </Badge>
                      </div>
                    </CardContent>
                    <CardFooter className="p-6 pt-0">
                      <Button 
                        className={`w-full transition-all duration-300 ${
                          canAfford 
                            ? 'bg-gradient-to-r from-primary to-primary/80 hover:shadow-lg hover:shadow-primary/25' 
                            : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                        }`}
                        disabled={!canAfford}
                      >
                        {canAfford ? (
                          <>
                            <ShoppingBag className="mr-2 h-4 w-4" />
                            立即兑换
                          </>
                        ) : (
                          <>
                            <Lock className="mr-2 h-5 w-5" />
                            积分不足 (缺 {product.pointsPrice - availablePoints})
                          </>
                        )}
                      </Button>
                    </CardFooter>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
