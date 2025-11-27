import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Cloud, ArrowRight, Link as LinkIcon, FileText, Send, RefreshCw, LogIn } from "lucide-react";
import { useLocation } from "wouter";
import { 
  fetchCloudSubsidyActivitiesFromAPI, 
  createCloudSubsidyApplicationAPI,
  type CloudSubsidyActivity 
} from "@/lib/cloudSubsidyApi";

// 简单的用户类型定义
interface User {
  userId: string;
  nickname: string;
  mobile: string;
}

export default function CloudSubsidy() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [cloudActivities, setCloudActivities] = useState<CloudSubsidyActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  // 加载用户数据和国补上云活动数据
  useEffect(() => {
    loadUserData();
    loadCloudSubsidyActivities();
  }, []);

  // 加载用户数据
  const loadUserData = async () => {
    try {
      // 模拟获取用户数据，实际项目中应该从认证系统获取
      const userData = {
        userId: '81b1df7e-a747-4a41-8a8f-a86b628c1326', // 使用真实的用户ID
        nickname: '用户0197',
        mobile: '18601200197'
      };
      setUser(userData);
    } catch (error) {
      console.error('加载用户数据失败:', error);
      // 用户未登录
      setUser(null);
    }
  };

  const loadCloudSubsidyActivities = async () => {
    try {
      setLoading(true);
      const activities = await fetchCloudSubsidyActivitiesFromAPI('active'); // 只获取进行中的活动
      setCloudActivities(activities);
      console.log('✅ 加载国补上云活动成功:', activities);
    } catch (error) {
      console.error('❌ 加载国补上云活动失败:', error);
      toast({
        title: "加载失败",
        description: "无法加载国补上云活动，请刷新页面重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleParticipate = (activity: CloudSubsidyActivity) => {
    if (activity.jumpUrl) {
      // 如果有专属下单链接，打开链接
      window.open(activity.jumpUrl, "_blank");
      
      // 显示引导提示
      toast({
        title: `🎯 已为您打开${activity.cloudProvider}专属下单页面`,
        description: `下单完成后，请回到本页面填写订单号申请${activity.subsidyRateMin === activity.subsidyRateMax ? `${activity.subsidyRateMin}%` : `${activity.subsidyRateMin}-${activity.subsidyRateMax}%`}补贴！`,
        duration: 8000,
      });

      // 3秒后显示第二个提示，引导用户注意输入框位置
      setTimeout(() => {
        toast({
          title: "💡 温馨提示",
          description: "订单号可在下方输入框填写",
          duration: 6000,
        });
      }, 3000);
    } else {
      // 如果没有专属链接，显示申请指导
      toast({
        title: `🎯 ${activity.cloudProvider}${activity.serviceType}国补活动`,
        description: `补贴比例：${activity.subsidyRateMin === activity.subsidyRateMax ? `${activity.subsidyRateMin}%` : `${activity.subsidyRateMin}-${activity.subsidyRateMax}%`}，最高补贴：¥${activity.maxSubsidyAmount}`,
        duration: 8000,
      });

      // 引导用户了解申请流程
      setTimeout(() => {
        toast({
          title: "💡 申请流程",
          description: "请先购买相关云服务，然后在下方填写订单信息申请补贴",
          duration: 6000,
        });
      }, 3000);
    }
  };

  const [orderNumbers, setOrderNumbers] = useState<{[key: string]: string}>({});
  const [submittedOrders, setSubmittedOrders] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState<{[key: string]: boolean}>({});

  const handleSubmitOrderNumber = async (activity: CloudSubsidyActivity) => {
    // 检查用户是否登录
    if (!user) {
      toast({
        title: "请先登录",
        description: "申请国补补贴需要登录账户，请先登录后再试",
        variant: "destructive",
      });
      // 跳转到登录页面或用户中心
      setLocation('/user-center');
      return;
    }

    const orderNumber = orderNumbers[activity.id];
    
    // 基础验证
    if (!orderNumber || orderNumber.trim() === '') {
      toast({
        title: "提交失败",
        description: "请输入有效的订单号",
        variant: "destructive",
      });
      return;
    }

    // 仅检查订单号是否已经提交过
    if (submittedOrders.has(orderNumber.trim())) {
      toast({
        title: "提交失败",
        description: `订单号 ${orderNumber} 已经提交过，请使用其他订单号申请补贴`,
        variant: "destructive",
      });
      return;
    }

    // 设置提交状态
    setSubmitting(prev => ({...prev, [activity.id]: true}));

    try {
      // 调用真实API提交申请，使用登录用户的真实信息
      await createCloudSubsidyApplicationAPI({
        activityId: activity.id,
        orderNumber: orderNumber.trim(),
        userId: user.userId, // 使用登录用户的真实ID
        userName: user.nickname,
        userPhone: user.mobile
      });

      // 提交成功
      toast({
        title: "申请提交成功",
        description: `${activity.cloudProvider}订单号 ${orderNumber} 已提交，正在审核中`,
        duration: 5000,
      });

      // 记录已提交的订单号
      setSubmittedOrders(prev => new Set([...prev, orderNumber.trim()]));

      // 清空输入框
      setOrderNumbers(prev => ({...prev, [activity.id]: ''}));

    } catch (error: any) {
      console.error('❌ 提交国补申请失败:', error);
      toast({
        title: "提交失败",
        description: error.message || "提交申请时发生错误，请稍后重试",
        variant: "destructive",
      });
    } finally {
      // 清除提交状态
      setSubmitting(prev => ({...prev, [activity.id]: false}));
    }
  };

  const handleOrderNumberChange = (activityId: string, value: string) => {
    setOrderNumbers(prev => ({...prev, [activityId]: value}));
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Cloud className="h-6 w-6 text-blue-600" />
              </div>
              <h1 className="font-heading font-bold text-4xl text-slate-900">国补上云</h1>
            </div>
            <p className="text-slate-600 text-lg max-w-2xl">
              精选云厂商补贴活动，通过专属链接下单，享官方优惠 + 平台积分双重奖励。
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
            <span className="ml-2 text-lg text-slate-600">加载中...</span>
          </div>
        ) : cloudActivities.length === 0 ? (
          <div className="text-center py-12">
            <Cloud className="h-16 w-16 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-500 text-lg">暂无进行中的国补上云活动</p>
            <Button 
              variant="outline" 
              onClick={loadCloudSubsidyActivities}
              className="mt-4"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              刷新
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {cloudActivities.map((activity) => (
              <Card key={activity.id} className="group overflow-hidden border-0 shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 flex flex-col h-full">
                <CardHeader className="p-0 relative aspect-video overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600">
                  <div className="w-full h-full flex items-center justify-center text-white">
                    <div className="text-center">
                      <Cloud className="h-16 w-16 mx-auto mb-2 opacity-80" />
                      <p className="text-lg font-bold">{activity.cloudProvider}</p>
                      <p className="text-sm opacity-80">{activity.serviceType}</p>
                    </div>
                  </div>
                  <div className="absolute top-4 right-4">
                     <Badge className="bg-green-600 text-white px-3 py-1 text-sm font-bold shadow-lg">
                       {activity.subsidyRateMin === activity.subsidyRateMax ? `${activity.subsidyRateMin}%` : `${activity.subsidyRateMin}-${activity.subsidyRateMax}%`} 补贴
                     </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-6 flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" className="text-xs">
                      官方补贴
                    </Badge>
                    {activity.status === "active" && <Badge className="bg-green-500">进行中</Badge>}
                    {activity.status === "inactive" && <Badge variant="secondary">已暂停</Badge>}
                    {activity.status === "expired" && <Badge variant="destructive">已过期</Badge>}
                  </div>
                  <h3 className="font-heading font-bold text-xl mb-2 line-clamp-1 text-slate-900">{activity.title}</h3>
                  <p className="text-slate-500 text-sm mb-4 line-clamp-2">{activity.description}</p>
                  <div className="space-y-2 text-sm text-slate-600">
                    <div className="flex justify-between">
                      <span>补贴比例：</span>
                      <span className="font-semibold text-green-600">{activity.subsidyRateMin === activity.subsidyRateMax ? `${activity.subsidyRateMin}%` : `${activity.subsidyRateMin}-${activity.subsidyRateMax}%`}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>最高补贴：</span>
                      <span className="font-semibold text-blue-600">¥{activity.maxSubsidyAmount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>参与企业：</span>
                      <span className="font-semibold">{activity.participantCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>截止时间：</span>
                      <span className="text-xs">{new Date(activity.applicationDeadline).toLocaleDateString()}</span>
                    </div>
                  </div>
                </CardContent>
              <CardFooter className="p-6 pt-0">
                <div className="w-full space-y-4">
                  <Button className="w-full rounded-xl" onClick={() => handleParticipate(activity)}>
                    国补专属下单链接
                    <LinkIcon className="ml-2 h-4 w-4" />
                  </Button>
                  
                  <div className="w-full bg-slate-50 rounded-lg p-4 border border-slate-200">
                    <div className="space-y-3">
                      <label className="text-sm font-semibold text-slate-700 block">
                        💼 订单号：
                      </label>
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={orderNumbers[activity.id] || ''}
                          onChange={(e) => handleOrderNumberChange(activity.id, e.target.value)}
                          placeholder="请输入订单号"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                        />
                        <Button 
                          className={`w-full py-3 font-medium rounded-lg shadow-md ${
                            !user 
                              ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                              : 'bg-green-600 hover:bg-green-700 text-white'
                          }`}
                          onClick={() => handleSubmitOrderNumber(activity)}
                          disabled={submitting[activity.id]}
                        >
                          {submitting[activity.id] ? (
                            <>
                              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                              提交中...
                            </>
                          ) : !user ? (
                            <>
                              <LogIn className="mr-2 h-4 w-4" />
                              登录后申请
                            </>
                          ) : (
                            <>
                              提交申请
                              <Send className="ml-2 h-4 w-4" />
                            </>
                          )}
                        </Button>
                      </div>
                      <p className="text-xs text-slate-500">
                        💡 腾讯会议下单完成后，请在此处填写订单号申请国补
                      </p>
                    </div>
                  </div>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
        )}

        {/* Process Step Guide */}
        <div className="mt-16 bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100">
          <h2 className="font-heading font-bold text-2xl text-center mb-4">如何领取补贴</h2>
          <p className="text-center text-slate-600 mb-12">（积分形式，可用于在积分商城兑换云资源、办公用品等产品）</p>
          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -z-10 -translate-y-1/2" />
            
            {[
              { step: "01", title: "点击「国补专属下单」", desc: "跳转到腾讯会议官网下单" },
              { step: "02", title: "复制腾讯会议订单号", desc: "复制腾讯会议官网的下单的订单号，粘贴到腾讯会议订单号下的输入框" },
              { step: "03", title: "点击申请", desc: "提交订单号进行审核，审核通过后发放积分补贴" }
            ].map((item, i) => (
              <div key={i} className="bg-white text-center">
                <div className="w-16 h-16 mx-auto bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold text-xl mb-4 border-4 border-white shadow-sm">
                  {item.step}
                </div>
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-slate-500 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
