import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { 
  Receipt, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Star,
  Calendar,
  DollarSign,
  FileText,
  Eye,
  RefreshCw
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getUserShareOrderApplicationsAPI, ShareOrderApplication } from '@/lib/shareOrderApi';

export default function UserShareOrderHistory() {
  const { toast } = useToast();
  const [applications, setApplications] = useState<ShareOrderApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<ShareOrderApplication | null>(null);
  const [showApplicationDetail, setShowApplicationDetail] = useState(false);

  // 模拟用户ID，实际应用中应该从用户状态获取
  const currentUserId = 'anonymous'; // 或从用户上下文获取

  // 加载用户的申请历史
  const loadApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getUserShareOrderApplicationsAPI(currentUserId);
      setApplications(data);
      console.log('✅ 获取到用户晒单申请历史:', data.length);
    } catch (error: any) {
      console.error('❌ 加载用户晒单申请历史失败:', error);
      setError('加载申请历史失败：' + error.message);
      toast({
        title: "加载失败",
        description: "无法加载您的申请历史",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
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
      default: return <Receipt className="h-4 w-4" />;
    }
  };

  // 查看申请详情
  const handleViewApplication = (application: ShareOrderApplication) => {
    setSelectedApplication(application);
    setShowApplicationDetail(true);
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
        <div className="max-w-4xl mx-auto">
          {/* 页面标题 */}
          <div className="text-center mb-8">
            <h1 className="font-heading font-bold text-3xl text-slate-900 mb-4">
              我的晒单申请
            </h1>
            <p className="text-slate-600">
              查看您提交的晒单申请状态和积分奖励记录
            </p>
          </div>

          {/* 统计卡片 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="flex items-center p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-full">
                    <Receipt className="h-5 w-5 text-blue-600" />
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

          {/* 申请列表 */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>申请历史</CardTitle>
                  <CardDescription>您提交的所有晒单申请记录</CardDescription>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={loadApplications}
                  disabled={loading}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  刷新
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-500">加载申请历史中...</p>
                  </div>
                </div>
              ) : error ? (
                <div className="text-center py-12">
                  <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                  <p className="text-red-600 font-medium mb-2">加载失败</p>
                  <p className="text-gray-500 mb-4">{error}</p>
                  <Button onClick={loadApplications} variant="outline">
                    重试
                  </Button>
                </div>
              ) : applications.length === 0 ? (
                <div className="text-center py-12">
                  <Receipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">您还没有提交过晒单申请</p>
                  <Button onClick={() => window.location.href = '/share-order'}>
                    立即晒单
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.map((application) => (
                    <Card key={application.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold">{application.merchantName}</h3>
                              <Badge className={getStatusColor(application.status)}>
                                <div className="flex items-center gap-1">
                                  {getStatusIcon(application.status)}
                                  {getStatusText(application.status)}
                                </div>
                              </Badge>
                              {application.amount && (
                                <Badge variant="outline">¥{application.amount}</Badge>
                              )}
                            </div>
                            <div className="text-sm text-gray-600 space-y-1">
                              <p className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                提交时间：{new Date(application.createdAt).toLocaleString()}
                              </p>
                              {(application.pointsAwarded !== null && application.pointsAwarded !== undefined) && (
                                <p className="flex items-center gap-2 text-green-600 font-medium">
                                  <Star className="h-4 w-4" />
                                  获得积分：{application.pointsAwarded}
                                </p>
                              )}
                              {application.adminNotes && (
                                <p className="flex items-center gap-2 text-blue-600">
                                  <FileText className="h-4 w-4" />
                                  管理员备注：{application.adminNotes}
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

      {/* 申请详情弹窗 */}
      <Dialog open={showApplicationDetail} onOpenChange={setShowApplicationDetail}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>申请详情</DialogTitle>
            <DialogDescription>
              查看您的晒单申请详细信息
            </DialogDescription>
          </DialogHeader>
          
          {selectedApplication && (
            <div className="space-y-6">
              {/* 基本信息 */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">商户名称</label>
                  <p className="text-base">{selectedApplication.merchantName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">消费金额</label>
                  <p className="text-base">¥{selectedApplication.amount || '未提供'}</p>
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
                  <label className="text-sm font-medium text-gray-600">提交时间</label>
                  <p className="text-base">{new Date(selectedApplication.createdAt).toLocaleString()}</p>
                </div>
              </div>

              {/* 用户备注 */}
              {selectedApplication.notes && (
                <div>
                  <label className="text-sm font-medium text-gray-600">我的备注</label>
                  <p className="text-base bg-gray-50 p-3 rounded-lg">{selectedApplication.notes}</p>
                </div>
              )}

              {/* 凭证图片 */}
              {selectedApplication.proofImageUrl && (
                <div>
                  <label className="text-sm font-medium text-gray-600">消费凭证</label>
                  <div className="mt-2">
                    <img 
                      src={`http://localhost:3001${selectedApplication.proofImageUrl}`}
                      alt="消费凭证"
                      className="max-w-full h-auto max-h-96 rounded-lg border"
                    />
                  </div>
                </div>
              )}

              {/* 审核结果 */}
              {selectedApplication.status !== 'pending' && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">审核结果</h3>
                  
                  <div className="space-y-4">
                    {selectedApplication.pointsAwarded && (
                      <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
                        <Star className="h-6 w-6 text-green-600" />
                        <div>
                          <p className="font-medium text-green-800">恭喜！您获得了积分奖励</p>
                          <p className="text-green-600">奖励积分：{selectedApplication.pointsAwarded}</p>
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
