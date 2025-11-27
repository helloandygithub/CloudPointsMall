import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  Cloud, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Star,
  Calendar,
  DollarSign,
  FileText,
  Eye,
  RefreshCw,
  ExternalLink,
  Plus
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { fetchCloudSubsidyActivitiesFromAPI, CloudSubsidyActivity } from '@/lib/cloudSubsidyApi';

// 用户国补上云申请接口
interface UserCloudSubsidyApplication {
  id: string;
  activityId: string;
  activityTitle: string;
  cloudProvider: string;
  serviceType: string;
  orderNumber: string;
  orderAmount?: number;
  subsidyAmount?: number;
  status: 'pending' | 'approved' | 'rejected';
  adminNotes?: string;
  pointsAwarded?: number;
  createdAt: string;
  updatedAt: string;
}

export default function UserCloudSubsidy() {
  const { toast } = useToast();
  const [activities, setActivities] = useState<CloudSubsidyActivity[]>([]);
  const [applications, setApplications] = useState<UserCloudSubsidyApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // 申请相关状态
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<CloudSubsidyActivity | null>(null);
  const [orderNumber, setOrderNumber] = useState('');
  const [orderAmount, setOrderAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 详情查看状态
  const [selectedApplication, setSelectedApplication] = useState<UserCloudSubsidyApplication | null>(null);
  const [showApplicationDetail, setShowApplicationDetail] = useState(false);

  // 模拟用户ID，实际应用中应该从用户状态获取
  const currentUserId = 'user_123'; // 或从用户上下文获取

  // 加载国补上云活动
  const loadActivities = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchCloudSubsidyActivitiesFromAPI('active');
      setActivities(data);
      console.log('✅ 获取到国补上云活动:', data.length);
    } catch (error: any) {
      console.error('❌ 加载国补上云活动失败:', error);
      setError('加载活动失败：' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // 加载用户申请历史（模拟数据）
  const loadUserApplications = async () => {
    try {
      // 这里应该调用实际的API获取用户申请历史
      // const data = await getUserCloudSubsidyApplicationsAPI(currentUserId);
      
      // 模拟数据
      const mockApplications: UserCloudSubsidyApplication[] = [
        {
          id: 'app_1',
          activityId: 'cloud_subsidy_1',
          activityTitle: '华为云ECS补贴活动',
          cloudProvider: '华为云',
          serviceType: 'ECS',
          orderNumber: 'HW202511260001',
          orderAmount: 2000,
          subsidyAmount: 800,
          status: 'approved',
          adminNotes: '订单验证通过，补贴已发放',
          pointsAwarded: 800,
          createdAt: '2025-11-20T10:00:00Z',
          updatedAt: '2025-11-21T15:30:00Z'
        },
        {
          id: 'app_2',
          activityId: 'cloud_subsidy_2',
          activityTitle: '腾讯云CVM补贴活动',
          cloudProvider: '腾讯云',
          serviceType: 'CVM',
          orderNumber: 'TX202511250001',
          orderAmount: 1500,
          status: 'pending',
          createdAt: '2025-11-25T14:00:00Z',
          updatedAt: '2025-11-25T14:00:00Z'
        }
      ];
      
      setApplications(mockApplications);
      console.log('✅ 获取到用户申请历史:', mockApplications.length);
    } catch (error: any) {
      console.error('❌ 加载用户申请历史失败:', error);
    }
  };

  useEffect(() => {
    loadActivities();
    loadUserApplications();
  }, []);

  // 获取状态颜色
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'approved': return 'bg-green-500';
      case 'rejected': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  // 获取状态文本
  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return '审核中';
      case 'approved': return '已通过';
      case 'rejected': return '已拒绝';
      default: return '未知';
    }
  };

  // 获取状态图标
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'approved': return <CheckCircle className="h-4 w-4" />;
      case 'rejected': return <XCircle className="h-4 w-4" />;
      default: return <Cloud className="h-4 w-4" />;
    }
  };

  // 申请国补上云补贴
  const handleApplySubsidy = (activity: CloudSubsidyActivity) => {
    setSelectedActivity(activity);
    setOrderNumber('');
    setOrderAmount('');
    setShowApplicationForm(true);
  };

  // 提交申请
  const handleSubmitApplication = async () => {
    if (!selectedActivity || !orderNumber.trim()) {
      toast({
        title: "提交失败",
        description: "请填写订单号",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // 这里应该调用实际的API提交申请
      // await createCloudSubsidyApplicationAPI({
      //   activityId: selectedActivity.id,
      //   orderNumber: orderNumber.trim(),
      //   orderAmount: parseFloat(orderAmount) || undefined,
      //   userId: currentUserId
      // });

      // 模拟提交成功
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast({
        title: "申请提交成功",
        description: `您的${selectedActivity.cloudProvider}补贴申请已提交，请等待审核`,
      });

      setShowApplicationForm(false);
      await loadUserApplications(); // 刷新申请历史
    } catch (error: any) {
      toast({
        title: "提交失败",
        description: error.message || "提交申请时发生错误，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 查看申请详情
  const handleViewApplication = (application: UserCloudSubsidyApplication) => {
    setSelectedApplication(application);
    setShowApplicationDetail(true);
  };

  // 跳转到专属下单链接
  const handleJumpToOrder = (activity: CloudSubsidyActivity) => {
    if (activity.jumpUrl) {
      window.open(activity.jumpUrl, '_blank');
      toast({
        title: "已打开专属下单页面",
        description: "下单完成后请回到本页面填写订单号申请补贴",
        duration: 5000,
      });
    }
  };

  // 统计数据
  const stats = {
    total: applications.length,
    pending: applications.filter(app => app.status === 'pending').length,
    approved: applications.filter(app => app.status === 'approved').length,
    rejected: applications.filter(app => app.status === 'rejected').length,
    totalPoints: applications
      .filter(app => app.status === 'approved' && app.pointsAwarded)
      .reduce((sum, app) => sum + (app.pointsAwarded || 0), 0)
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-12">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* 页面标题 */}
          <div className="text-center mb-8">
            <h1 className="font-heading font-bold text-3xl text-slate-900 mb-4">
              我的国补上云申请
            </h1>
            <p className="text-slate-600">
              申请国补上云补贴，享受政府补贴优惠
            </p>
          </div>

          {/* 统计卡片 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="flex items-center p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-full">
                    <Cloud className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">总申请</p>
                    <p className="text-xl font-bold">{stats.total}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-yellow-100 rounded-full">
                    <Clock className="h-5 w-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">审核中</p>
                    <p className="text-xl font-bold">{stats.pending}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-100 rounded-full">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">已通过</p>
                    <p className="text-xl font-bold">{stats.approved}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-purple-100 rounded-full">
                    <Star className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">总积分</p>
                    <p className="text-xl font-bold">{stats.totalPoints}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* 可申请的活动 */}
            <Card>
              <CardHeader>
                <CardTitle>可申请的国补活动</CardTitle>
                <CardDescription>选择合适的活动申请政府补贴</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                      <p className="text-gray-500">加载活动中...</p>
                    </div>
                  </div>
                ) : error ? (
                  <div className="text-center py-12">
                    <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <p className="text-red-600 font-medium mb-2">加载失败</p>
                    <p className="text-gray-500 mb-4">{error}</p>
                    <Button onClick={loadActivities} variant="outline">
                      重试
                    </Button>
                  </div>
                ) : activities.length === 0 ? (
                  <div className="text-center py-12">
                    <Cloud className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">暂无可申请的活动</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activities.map((activity) => (
                      <Card key={activity.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-blue-100 rounded-full">
                                <Cloud className="h-5 w-5 text-blue-600" />
                              </div>
                              <div>
                                <h3 className="font-semibold">{activity.title}</h3>
                                <p className="text-sm text-gray-600">{activity.cloudProvider} - {activity.serviceType}</p>
                              </div>
                            </div>
                            <Badge className="bg-green-500">
                              {activity.subsidyRateMin === activity.subsidyRateMax 
                                ? `${activity.subsidyRateMin}%` 
                                : `${activity.subsidyRateMin}-${activity.subsidyRateMax}%`} 补贴
                            </Badge>
                          </div>
                          
                          <div className="text-sm text-gray-600 mb-3">
                            <p>最高补贴：¥{activity.maxSubsidyAmount}</p>
                            <p>截止时间：{new Date(activity.applicationDeadline).toLocaleDateString()}</p>
                          </div>

                          <div className="flex gap-2">
                            {activity.jumpUrl && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleJumpToOrder(activity)}
                              >
                                <ExternalLink className="h-4 w-4 mr-1" />
                                专属下单
                              </Button>
                            )}
                            <Button 
                              size="sm"
                              onClick={() => handleApplySubsidy(activity)}
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              申请补贴
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 申请历史 */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>申请历史</CardTitle>
                    <CardDescription>您的国补申请记录</CardDescription>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={loadUserApplications}
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    刷新
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {applications.length === 0 ? (
                  <div className="text-center py-12">
                    <Cloud className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">您还没有申请记录</p>
                    <p className="text-sm text-gray-400">选择左侧的活动开始申请吧</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {applications.map((application) => (
                      <Card key={application.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="font-semibold">{application.activityTitle}</h3>
                                <Badge className={getStatusColor(application.status)}>
                                  <div className="flex items-center gap-1">
                                    {getStatusIcon(application.status)}
                                    {getStatusText(application.status)}
                                  </div>
                                </Badge>
                              </div>
                              <div className="text-sm text-gray-600 space-y-1">
                                <p>订单号：{application.orderNumber}</p>
                                {application.orderAmount && (
                                  <p>订单金额：¥{application.orderAmount}</p>
                                )}
                                <p className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4" />
                                  申请时间：{new Date(application.createdAt).toLocaleString()}
                                </p>
                                {(application.pointsAwarded !== null && application.pointsAwarded !== undefined) && (
                                  <p className="flex items-center gap-2 text-green-600 font-medium">
                                    <Star className="h-4 w-4" />
                                    获得积分：{application.pointsAwarded}
                                  </p>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleViewApplication(application)}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                查看详情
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
        </div>
      </div>

      {/* 申请表单弹窗 */}
      <Dialog open={showApplicationForm} onOpenChange={setShowApplicationForm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>申请国补上云补贴</DialogTitle>
            <DialogDescription>
              请填写您的订单信息申请补贴
            </DialogDescription>
          </DialogHeader>
          
          {selectedActivity && (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold text-blue-900">{selectedActivity.title}</h3>
                <p className="text-sm text-blue-700">{selectedActivity.cloudProvider} - {selectedActivity.serviceType}</p>
                <p className="text-sm text-blue-600">
                  补贴比例：{selectedActivity.subsidyRateMin === selectedActivity.subsidyRateMax 
                    ? `${selectedActivity.subsidyRateMin}%` 
                    : `${selectedActivity.subsidyRateMin}-${selectedActivity.subsidyRateMax}%`}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-600">订单号 *</label>
                <Input
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="请输入您的订单号"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-600">订单金额（可选）</label>
                <Input
                  type="number"
                  value={orderAmount}
                  onChange={(e) => setOrderAmount(e.target.value)}
                  placeholder="请输入订单金额"
                  className="mt-1"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setShowApplicationForm(false)}
                  disabled={isSubmitting}
                >
                  取消
                </Button>
                <Button 
                  onClick={handleSubmitApplication}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? '提交中...' : '提交申请'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 申请详情弹窗 */}
      <Dialog open={showApplicationDetail} onOpenChange={setShowApplicationDetail}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>申请详情</DialogTitle>
            <DialogDescription>
              查看您的国补申请详细信息
            </DialogDescription>
          </DialogHeader>
          
          {selectedApplication && (
            <div className="space-y-6">
              {/* 基本信息 */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">活动名称</label>
                  <p className="text-base">{selectedApplication.activityTitle}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">云服务商</label>
                  <p className="text-base">{selectedApplication.cloudProvider}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">服务类型</label>
                  <p className="text-base">{selectedApplication.serviceType}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">申请状态</label>
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(selectedApplication.status)}>
                      <div className="flex items-center gap-1">
                        {getStatusIcon(selectedApplication.status)}
                        {getStatusText(selectedApplication.status)}
                      </div>
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">订单号</label>
                  <p className="text-base font-mono">{selectedApplication.orderNumber}</p>
                </div>
                {selectedApplication.orderAmount && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">订单金额</label>
                    <p className="text-base">¥{selectedApplication.orderAmount}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-gray-600">申请时间</label>
                  <p className="text-base">{new Date(selectedApplication.createdAt).toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">更新时间</label>
                  <p className="text-base">{new Date(selectedApplication.updatedAt).toLocaleString()}</p>
                </div>
              </div>

              {/* 审核结果 */}
              {selectedApplication.status !== 'pending' && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">审核结果</h3>
                  
                  <div className="space-y-4">
                    {selectedApplication.subsidyAmount && (
                      <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
                        <DollarSign className="h-6 w-6 text-green-600" />
                        <div>
                          <p className="font-medium text-green-800">补贴金额</p>
                          <p className="text-green-600">¥{selectedApplication.subsidyAmount}</p>
                        </div>
                      </div>
                    )}

                    {(selectedApplication.pointsAwarded !== null && selectedApplication.pointsAwarded !== undefined) && (
                      <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg">
                        <Star className="h-6 w-6 text-purple-600" />
                        <div>
                          <p className="font-medium text-purple-800">积分奖励</p>
                          <p className="text-purple-600">{selectedApplication.pointsAwarded} 积分</p>
                        </div>
                      </div>
                    )}

                    {selectedApplication.adminNotes && (
                      <div>
                        <label className="text-sm font-medium text-gray-600">管理员备注</label>
                        <p className="text-base bg-gray-50 p-3 rounded-lg">{selectedApplication.adminNotes}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <Button onClick={() => setShowApplicationDetail(false)}>
                  关闭
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
