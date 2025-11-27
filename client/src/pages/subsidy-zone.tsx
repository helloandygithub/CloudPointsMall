import { useState, useEffect } from "react";
import { PRODUCTS, Product } from "@/lib/mockData";
import { getPointsActivitiesFromAPI, type PointsActivity } from "@/lib/activitiesApi";
import { getAvailableSubsidyActivities, type SubsidyActivity } from "@/lib/subsidyActivitiesApi";
import { getActivityTypeLabel, getActivityTypeIcon } from "@/lib/pointsActivities";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Tag, ArrowRight, Coins, Users, Calendar, Gift, RefreshCw, DollarSign, Percent } from "lucide-react";

import { Link } from "wouter";

export default function SubsidyZone() {
  const { toast } = useToast();
  const [pointsActivities, setPointsActivities] = useState<PointsActivity[]>([]);
  const [subsidyActivities, setSubsidyActivities] = useState<SubsidyActivity[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Filter products that are physical (type 1) and on shelf
  const products = PRODUCTS.filter(p => p.type === 1 && p.is_shelf);

  // Load points activities on component mount and set up refresh interval
  useEffect(() => {
    const loadActivities = async () => {
      try {
        console.log('🔄 Loading activities...');
        
        // 并行加载积分活动和补贴活动
        const [pointsActivitiesData, subsidyActivitiesData] = await Promise.all([
          getPointsActivitiesFromAPI(),
          getAvailableSubsidyActivities()
        ]);
        
        console.log('✅ Points activities loaded:', pointsActivitiesData);
        console.log('✅ Subsidy activities loaded:', subsidyActivitiesData);
        
        setPointsActivities(pointsActivitiesData);
        setSubsidyActivities(subsidyActivitiesData);
      } catch (error) {
        console.error('❌ Failed to load activities:', error);
        toast({
          title: "加载失败",
          description: "无法加载活动数据，请稍后重试",
          variant: "destructive"
        });
      }
    };

    // Load initially
    loadActivities();

    // Set up interval to refresh activities every 30 seconds
    const interval = setInterval(loadActivities, 30000);

    return () => clearInterval(interval);
  }, [toast]);

  const handleJoinActivity = (activityId: string, activityName: string) => {
    toast({
      title: "参与成功",
      description: `已成功参与"${activityName}"活动`,
    });
  };

  const handleRefreshActivities = async () => {
    try {
      setIsLoading(true);
      console.log('🔄 Refreshing activities...');
      
      // 并行刷新积分活动和补贴活动
      const [pointsActivitiesData, subsidyActivitiesData] = await Promise.all([
        getPointsActivitiesFromAPI(),
        getAvailableSubsidyActivities()
      ]);
      
      console.log('✅ Points activities refreshed:', pointsActivitiesData);
      console.log('✅ Subsidy activities refreshed:', subsidyActivitiesData);
      
      setPointsActivities(pointsActivitiesData);
      setSubsidyActivities(subsidyActivitiesData);
      
      toast({
        title: "刷新成功",
        description: `活动列表已更新 (积分活动: ${pointsActivitiesData.length}, 补贴活动: ${subsidyActivitiesData.length})`,
      });
    } catch (error) {
      console.error('❌ Failed to refresh activities:', error);
      toast({
        title: "刷新失败",
        description: "无法刷新活动数据，请稍后重试",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Tag className="h-6 w-6 text-purple-600" />
              </div>
              <h1 className="font-heading font-bold text-4xl text-slate-900">活动专区</h1>
            </div>
            <p className="text-slate-600 text-lg max-w-2xl">
              参与积分活动赚取积分，享受政府和平台特别补贴的精选实物商品。
            </p>
          </div>
          <div className="flex gap-2">
             <Button 
               variant="outline" 
               onClick={handleRefreshActivities}
               disabled={isLoading}
             >
               {isLoading ? (
                 <>
                   <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                   刷新中...
                 </>
               ) : (
                 <>
                   <RefreshCw className="h-4 w-4 mr-2" />
                   刷新活动
                 </>
               )}
             </Button>
             <Button variant="outline">按积分排序</Button>
             <Button variant="outline">最新活动</Button>
          </div>
        </div>

        {/* 积分活动区域 */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Coins className="h-6 w-6 text-blue-600" />
            </div>
            <h2 className="font-heading font-bold text-2xl text-slate-900">热门积分活动</h2>
          </div>
          
          {pointsActivities.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-500 mb-4">
                {isLoading ? '正在加载活动数据...' : '暂无活动数据'}
              </div>
              {!isLoading && (
                <Button onClick={handleRefreshActivities} variant="outline">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  重新加载
                </Button>
              )}
            </div>
          ) : (
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pointsActivities.map((activity) => (
                <Card key={activity.id} className="group overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                  <CardHeader className="p-6 pb-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{getActivityTypeIcon(activity.type)}</span>
                        <Badge variant="outline" className="text-xs">
                          {getActivityTypeLabel(activity.type)}
                        </Badge>
                      </div>
                      <Badge className="bg-green-500 hover:bg-green-600 text-white">
                        +{activity.pointsReward} 积分
                      </Badge>
                    </div>
                    <h3 className="font-heading font-bold text-xl text-slate-900 mb-2">
                      {activity.name}
                    </h3>
                    <p className="text-slate-600 text-sm line-clamp-2">
                      {activity.description}
                    </p>
                  </CardHeader>
                  
                  <CardContent className="p-6 pt-0">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2 text-slate-500">
                          <Users className="h-4 w-4" />
                          <span>已参与 {activity.currentParticipants.toLocaleString()} 人</span>
                        </div>
                        {activity.maxParticipants && (
                          <div className="text-slate-500">
                            限额 {activity.maxParticipants.toLocaleString()} 人
                          </div>
                        )}
                      </div>
                      
                      {activity.maxParticipants && (
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full transition-all duration-300" 
                            style={{ 
                              width: `${Math.min((activity.currentParticipants / activity.maxParticipants) * 100, 100)}%` 
                            }}
                          />
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Calendar className="h-4 w-4" />
                        <span>
                          {new Date(activity.startDate).toLocaleDateString()} - {new Date(activity.endDate).toLocaleDateString()}
                        </span>
                      </div>
                      
                      {activity.conditions && activity.conditions.length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs font-medium text-slate-700 mb-1">参与条件:</p>
                          <ul className="text-xs text-slate-600 space-y-1">
                            {activity.conditions.slice(0, 2).map((condition, index) => (
                              <li key={index} className="flex items-start gap-1">
                                <span className="text-green-500 mt-0.5">✓</span>
                                <span className="line-clamp-1">{condition}</span>
                              </li>
                            ))}
                            {activity.conditions.length > 2 && (
                              <li className="text-blue-600">查看更多...</li>
                            )}
                          </ul>
                        </div>
                      )}
                      
                      {activity.benefits && activity.benefits.length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs font-medium text-slate-700 mb-1">活动福利:</p>
                          <ul className="text-xs text-slate-600 space-y-1">
                            {activity.benefits.slice(0, 2).map((benefit, index) => (
                              <li key={index} className="flex items-start gap-1">
                                <span className="text-amber-500 mt-0.5">★</span>
                                <span className="line-clamp-1">{benefit}</span>
                              </li>
                            ))}
                            {activity.benefits.length > 2 && (
                              <li className="text-blue-600">查看更多...</li>
                            )}
                          </ul>
                        </div>
                      )}
                    </div>
                  </CardContent>
                  
                  <CardFooter className="p-6 pt-0">
                    <Button 
                      className="w-full rounded-xl"
                      onClick={() => handleJoinActivity(activity.id, activity.name)}
                    >
                      <Gift className="mr-2 h-4 w-4" />
                      立即参与
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* 补贴活动区域 */}
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-red-100 rounded-lg">
            <Tag className="h-6 w-6 text-red-600" />
          </div>
          <h2 className="font-heading font-bold text-2xl text-slate-900">补贴活动</h2>
        </div>

        {subsidyActivities.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 mb-4">
              {isLoading ? '正在加载补贴活动数据...' : '暂无补贴活动'}
            </div>
            {!isLoading && (
              <Button onClick={handleRefreshActivities} variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                重新加载
              </Button>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subsidyActivities.map((activity) => (
              <Card key={activity.id} className="group overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <CardHeader className="p-6 pb-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">💰</span>
                      <Badge variant="outline" className="text-xs">
                        {activity.category}
                      </Badge>
                    </div>
                    <Badge className="bg-red-500 hover:bg-red-600 text-white">
                      {activity.discountPercentage}% OFF
                    </Badge>
                  </div>
                  <h3 className="font-heading font-bold text-xl text-slate-900 mb-2">
                    {activity.title}
                  </h3>
                  <p className="text-slate-600 text-sm line-clamp-2">
                    {activity.description}
                  </p>
                </CardHeader>
                
                <CardContent className="p-6 pt-0">
                  <div className="space-y-3">
                    {/* 价格信息 */}
                    <div className="flex items-baseline gap-3">
                      <span className="text-2xl font-bold text-red-600">¥{activity.subsidyPrice.toLocaleString()}</span>
                      <span className="text-slate-400 line-through text-sm">¥{activity.originalPrice.toLocaleString()}</span>
                    </div>
                    
                    {/* 补贴信息 */}
                    <div className="flex items-center gap-2 text-sm">
                      <DollarSign className="h-4 w-4 text-green-600" />
                      <span className="text-green-600 font-medium">
                        补贴 ¥{activity.subsidyAmount.toLocaleString()}
                      </span>
                    </div>
                    
                    {/* 参与情况 */}
                    <div className="flex items-center justify-between text-sm text-slate-500">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span>{activity.currentParticipants} 人参与</span>
                      </div>
                      {activity.maxParticipants && (
                        <span>限 {activity.maxParticipants} 人</span>
                      )}
                    </div>
                    
                    {/* 进度条 */}
                    {activity.maxParticipants && (
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-red-500 h-full rounded-full transition-all duration-300" 
                          style={{ 
                            width: `${Math.min((activity.currentParticipants / activity.maxParticipants) * 100, 100)}%` 
                          }} 
                        />
                      </div>
                    )}
                    
                    {/* 申请条件 */}
                    <div className="text-xs text-slate-400">
                      <div className="flex items-center gap-1 mb-1">
                        <Calendar className="h-3 w-3" />
                        <span>申请条件:</span>
                      </div>
                      <ul className="list-disc list-inside space-y-1 ml-4">
                        {activity.eligibilityRules.slice(0, 2).map((rule, index) => (
                          <li key={index} className="line-clamp-1">{rule}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
                
                <CardFooter className="p-6 pt-0">
                  <Button 
                    className="w-full rounded-xl"
                    disabled={!activity.isAvailable}
                  >
                    {activity.isAvailable ? (
                      <>
                        <Gift className="mr-2 h-4 w-4" />
                        立即申请
                      </>
                    ) : (
                      <>
                        已结束
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
