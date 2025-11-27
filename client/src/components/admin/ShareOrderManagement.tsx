import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  Receipt, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Search, 
  Filter,
  Eye,
  RefreshCw,
  Download,
  Calendar
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { 
  getShareOrderApplicationsAPI, 
  updateShareOrderApplicationAPI,
  ShareOrderApplication,
  ShareOrderStats
} from '@/lib/shareOrderApi';

export default function ShareOrderManagement() {
  const { toast } = useToast();
  const [applications, setApplications] = useState<ShareOrderApplication[]>([]);
  const [stats, setStats] = useState<ShareOrderStats>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    total_points_awarded: 0
  });
  const [loading, setLoading] = useState(true);
  
  // 筛选和搜索状态
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedApplication, setSelectedApplication] = useState<ShareOrderApplication | null>(null);
  
  // 审核弹窗状态
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [showRejectionDialog, setShowRejectionDialog] = useState(false);
  const [pointsToAward, setPointsToAward] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [selectKey, setSelectKey] = useState(0);
  
  // 图片预览弹窗状态
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState('');

  // 加载数据
  const loadApplications = async () => {
    try {
      setLoading(true);
      const response = await getShareOrderApplicationsAPI();
      setApplications(response.data);
      console.log('🔍 管理后台 - 第一条记录的完整数据:', response.data[0]);
      console.log('🔍 管理后台 - 第一条记录的截图字段:', response.data[0]?.proofImageUrl);
      console.log('🔍 管理后台 - 第一条记录的积分字段:', response.data[0]?.pointsAwarded);
      console.log('🔍 管理后台 - 所有记录的积分字段:', response.data.map(app => ({ id: app.id.slice(-8), points: app.pointsAwarded, status: app.status })));
      
      // 计算统计数据
      const newStats = {
        total: response.data.length,
        pending: response.data.filter(app => app.status === 'pending').length,
        approved: response.data.filter(app => app.status === 'approved').length,
        rejected: response.data.filter(app => app.status === 'rejected').length,
        total_points_awarded: response.data
          .filter(app => app.status === 'approved' && app.pointsAwarded)
          .reduce((sum, app) => sum + (app.pointsAwarded || 0), 0)
      };
      setStats(newStats);
      
      console.log('✅ 晒单申请数据加载成功:', response.data.length);
    } catch (error: any) {
      console.error('❌ 加载晒单申请失败:', error);
      toast({
        title: "加载失败",
        description: "无法加载晒单申请数据",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  // 获取状态文本
  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return '审核中';
      case 'approved': return '已通过';
      case 'rejected': return '已拒绝';
      default: return '未知';
    }
  };

  // 打开审核通过弹窗
  const handleOpenApprovalDialog = (application: ShareOrderApplication) => {
    setSelectedApplication(application);
    setPointsToAward('');
    setShowApprovalDialog(true);
  };

  // 确认审核通过
  const handleConfirmApproval = async () => {
    if (!selectedApplication) return;
    
    const points = parseInt(pointsToAward);
    if (!points || points <= 0) {
      toast({
        title: "输入错误",
        description: "请输入有效的积分数量",
        variant: "destructive",
      });
      return;
    }

    try {
      await updateShareOrderApplicationAPI(selectedApplication.id, { 
        status: 'approved',
        points_awarded: points,
        admin_notes: `审核通过，奖励${points}积分`
      });
      
      // 重置选择状态，强制重新渲染
      setSelectKey(prev => prev + 1);
      
      toast({
        title: "审核成功",
        description: `申请已批准，奖励 ${points} 积分`,
      });
      
      setShowApprovalDialog(false);
      setSelectedApplication(null);
      setPointsToAward('');
      loadApplications();
    } catch (error: any) {
      toast({
        title: "审核失败",
        description: error.message || "审核申请失败",
        variant: "destructive",
      });
    }
  };

  // 打开拒绝弹窗
  const handleOpenRejectionDialog = (application: ShareOrderApplication) => {
    setSelectedApplication(application);
    setRejectionReason('');
    setShowRejectionDialog(true);
  };

  // 确认审核不通过
  const handleConfirmRejection = async () => {
    if (!selectedApplication) return;
    
    if (!rejectionReason.trim()) {
      toast({
        title: "输入错误",
        description: "请填写拒绝理由",
        variant: "destructive",
      });
      return;
    }

    try {
      await updateShareOrderApplicationAPI(selectedApplication.id, { 
        status: 'rejected',
        admin_notes: rejectionReason.trim()
      });
      
      toast({
        title: "审核完成",
        description: "申请已拒绝",
      });
      
      setShowRejectionDialog(false);
      setSelectedApplication(null);
      setRejectionReason('');
      loadApplications();
    } catch (error: any) {
      toast({
        title: "审核失败",
        description: error.message || "审核申请失败",
        variant: "destructive",
      });
    }
  };

  // 处理审核动作选择
  const handleAuditAction = (application: ShareOrderApplication, action: string) => {
    if (action === 'approved') {
      handleOpenApprovalDialog(application);
    } else if (action === 'rejected') {
      handleOpenRejectionDialog(application);
    } else if (action === 'revoke') {
      handleRevokeApproval(application);
    }
  };

  // 撤销审核结果（通过或拒绝）
  const handleRevokeApproval = async (application: ShareOrderApplication) => {
    try {
      await updateShareOrderApplicationAPI(application.id, {
        status: 'pending',
        points_awarded: 0,
        admin_notes: ''
      });

      const statusText = application.status === 'approved' ? '审核通过' : '审核拒绝';
      toast({
        title: "撤销成功",
        description: `申请已撤销${statusText}，重新回到待审核状态`,
      });

      loadApplications();
    } catch (error: any) {
      toast({
        title: "撤销失败",
        description: error.message || "撤销审核失败",
        variant: "destructive",
      });
    }
  };

  // 打开图片预览
  const handleViewImage = (imageUrl: string) => {
    setSelectedImageUrl(imageUrl);
    setShowImageDialog(true);
  };

  // 获取积分分值显示
  const getPointsDisplay = (application: ShareOrderApplication) => {
    switch (application.status) {
      case 'pending':
        // 审核中状态：显示申请时的积分值或"-"
        return (application.pointsAwarded !== null && application.pointsAwarded !== undefined)
          ? `${application.pointsAwarded}分` : '-';
      case 'approved':
        // 已通过状态：显示实际奖励的积分值
        return (application.pointsAwarded !== null && application.pointsAwarded !== undefined)
          ? `${application.pointsAwarded}分` : '-';
      case 'rejected':
        // 已拒绝状态：显示"-"，因为没有积分奖励
        return '-';
      default:
        return (application.pointsAwarded !== null && application.pointsAwarded !== undefined)
          ? `${application.pointsAwarded}分` : '-';
    }
  };

  // 获取状态徽章
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-500">审核中</Badge>;
      case 'approved':
        return <Badge className="bg-green-500">已通过</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500">已拒绝</Badge>;
      default:
        return <Badge className="bg-gray-500">未知</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">总申请数</p>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-gray-500">累计申请</p>
              </div>
              <Receipt className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">审核中</p>
                <p className="text-2xl font-bold">{stats.pending}</p>
                <p className="text-xs text-gray-500">等待审核</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">已通过</p>
                <p className="text-2xl font-bold">{stats.approved}</p>
                <p className="text-xs text-gray-500">审核通过</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">已拒绝</p>
                <p className="text-2xl font-bold">{stats.rejected}</p>
                <p className="text-xs text-gray-500">审核拒绝</p>
              </div>
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 操作栏 */}
      <div className="flex flex-col lg:flex-row gap-4">
        <Button onClick={loadApplications} variant="outline">
          <RefreshCw className="w-4 h-4 mr-2" />
          刷新数据
        </Button>
        <Button variant="outline">
          <Download className="w-4 h-4 mr-2" />
          导出数据
        </Button>
        
        <div className="flex flex-1 gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="搜索申请..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="状态筛选" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">审核中</SelectItem>
              <SelectItem value="approved">已通过</SelectItem>
              <SelectItem value="rejected">已拒绝</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 申请列表 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="w-5 h-5" />
            晒单申请列表
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <RefreshCw className="w-6 h-6 animate-spin mr-2" />
              <span>加载中...</span>
            </div>
          ) : applications.length === 0 ? (
            <div className="text-center py-8">
              <Receipt className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">暂无申请记录</p>
            </div>
          ) : (
            <div className="space-y-3">
              {/* 表头 */}
              <div className="flex items-center justify-between p-3 bg-gray-50 border rounded-lg font-medium text-sm text-gray-700">
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-8"></div> {/* 图标占位 */}
                  
                  <div className="w-20">申请ID</div>
                  <div className="w-32">活动名称</div>
                  <div className="w-24">用户信息</div>
                  <div className="w-20">订单号</div>
                  <div className="w-16">积分分值</div>
                  <div className="w-20">状态</div>
                  <div className="w-32">申请时间</div>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="w-24">审核</div>
                  <div className="w-24">审核时间</div>
                  <div className="w-16">凭证</div>
                </div>
              </div>
              
              {applications.map((application) => (
                <div key={application.id} className="flex items-center justify-between p-3 bg-white border rounded-lg hover:shadow-sm transition-shadow">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="p-2 bg-green-100 rounded">
                      <Receipt className="h-4 w-4 text-green-600" />
                    </div>
                    
                    {/* 申请ID */}
                    <div className="w-20">
                      <span className="font-mono text-sm font-medium">{application.id.slice(-8)}</span>
                    </div>
                    
                    {/* 活动名称 */}
                    <div className="w-32">
                      <div>
                        <p className="font-medium text-sm">晒单领积分</p>
                        <p className="text-xs text-gray-500">{application.merchantName}</p>
                      </div>
                    </div>
                    
                    {/* 用户信息 */}
                    <div className="w-24">
                      <div>
                        <p className="font-medium text-sm">{application.userName || '未知'}</p>
                        {application.userPhone && (
                          <p className="text-xs text-gray-500">{application.userPhone}</p>
                        )}
                      </div>
                    </div>
                    
                    {/* 订单号 */}
                    <div className="w-20">
                      <span className="font-mono text-sm">{application.id.slice(-8).toUpperCase()}</span>
                    </div>
                    
                    {/* 积分分值 */}
                    <div className="w-16">
                      <span className="text-sm font-medium text-green-600">
                        {getPointsDisplay(application)}
                      </span>
                    </div>
                    
                    {/* 状态 */}
                    <div className="w-20">
                      {getStatusBadge(application.status)}
                    </div>
                    
                    {/* 申请时间 */}
                    <div className="w-32">
                      <div>
                        <p className="text-sm">{new Date(application.createdAt).toLocaleDateString()}</p>
                        <p className="text-xs text-gray-500">{new Date(application.createdAt).toLocaleTimeString().slice(0, 5)}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {/* 审核 */}
                    <Select 
                      key={`select-${application.id}-${selectKey}`}
                      onValueChange={(value) => handleAuditAction(application, value)}
                    >
                      <SelectTrigger className="w-24">
                        <SelectValue placeholder="审核" />
                      </SelectTrigger>
                      <SelectContent>
                        {application.status === 'pending' && (
                          <>
                            <SelectItem value="approved">通过</SelectItem>
                            <SelectItem value="rejected">拒绝</SelectItem>
                          </>
                        )}
                        {(application.status === 'approved' || application.status === 'rejected') && (
                          <SelectItem value="revoke">撤销</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    
                    {/* 审核时间 */}
                    <div className="w-24 text-xs text-gray-500">
                      {application.status !== 'pending' && application.updatedAt ? (
                        <div>
                          <p>{new Date(application.updatedAt).toLocaleDateString()}</p>
                          <p>{new Date(application.updatedAt).toLocaleTimeString().slice(0, 5)}</p>
                        </div>
                      ) : (
                        <span>-</span>
                      )}
                    </div>
                    
                    {/* 查看凭证 */}
                    {application.proofImageUrl && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewImage(application.proofImageUrl!)}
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

      {/* 审核通过弹窗 */}
      <Dialog open={showApprovalDialog} onOpenChange={setShowApprovalDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>审核通过</DialogTitle>
            <DialogDescription>
              请设置奖励积分数量
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-600">奖励积分</label>
              <Input
                type="number"
                value={pointsToAward}
                onChange={(e) => setPointsToAward(e.target.value)}
                placeholder="请输入积分数量"
                className="mt-1"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowApprovalDialog(false)}
                className="flex-1"
              >
                取消
              </Button>
              <Button
                onClick={handleConfirmApproval}
                className="flex-1"
              >
                确认通过
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 审核拒绝弹窗 */}
      <Dialog open={showRejectionDialog} onOpenChange={setShowRejectionDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>审核不通过</DialogTitle>
            <DialogDescription>
              请填写拒绝理由
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-600">拒绝理由</label>
              <Textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="请输入拒绝理由..."
                className="mt-1"
                rows={3}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowRejectionDialog(false)}
                className="flex-1"
              >
                取消
              </Button>
              <Button
                onClick={handleConfirmRejection}
                variant="destructive"
                className="flex-1"
              >
                确认拒绝
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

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
