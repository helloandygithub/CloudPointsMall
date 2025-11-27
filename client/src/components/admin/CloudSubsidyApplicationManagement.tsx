import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { 
  CheckCircle, XCircle, Eye, Search, Filter, Download, RefreshCw, FileText, RotateCcw, Cloud, Clock
} from "lucide-react";
import {
  getAllCloudSubsidyApplicationsAPI,
  updateCloudSubsidyApplicationAPI,
  type CloudSubsidyApplication
} from '@/lib/cloudSubsidyApi';

export default function CloudSubsidyApplicationManagement() {
  const { toast } = useToast();
  const [applications, setApplications] = useState<CloudSubsidyApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  });
  
  // 审核弹窗状态
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [showRejectionDialog, setShowRejectionDialog] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<CloudSubsidyApplication | null>(null);
  const [pointsToAward, setPointsToAward] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [selectKey, setSelectKey] = useState(0); // 用于重置下拉选择框

  // 加载申请列表
  const loadApplications = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 10,
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(searchTerm && { search: searchTerm })
      };
      
      const response = await getAllCloudSubsidyApplicationsAPI(params);
      setApplications(response.data);
      setTotalPages(response.totalPages);
      
      // 计算统计数据
      const stats = {
        total: response.total,
        pending: response.data.filter(app => app.status === 'pending').length,
        approved: response.data.filter(app => app.status === 'approved').length,
        rejected: response.data.filter(app => app.status === 'rejected').length
      };
      setStats(stats);
      
      console.log('✅ 加载国补申请成功:', response);
    } catch (error) {
      console.error('❌ 加载国补申请失败:', error);
      toast({
        title: "加载失败",
        description: "无法加载国补申请数据，请刷新页面重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, [currentPage, statusFilter, searchTerm]);

  // 打开审核弹窗
  const handleOpenApprovalDialog = (application: CloudSubsidyApplication) => {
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
      await updateCloudSubsidyApplicationAPI(selectedApplication.id, { 
        status: 'approved',
        pointsAwarded: points
      });
      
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
  const handleOpenRejectionDialog = (application: CloudSubsidyApplication) => {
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
      await updateCloudSubsidyApplicationAPI(selectedApplication.id, { 
        status: 'rejected',
        adminNotes: rejectionReason.trim()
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
  const handleAuditAction = (application: CloudSubsidyApplication, action: string) => {
    if (action === 'approved') {
      handleOpenApprovalDialog(application);
    } else if (action === 'rejected') {
      handleOpenRejectionDialog(application);
    } else if (action === 'revoke') {
      handleRevokeApproval(application);
    }
  };

  // 撤销审核结果（通过或拒绝）
  const handleRevokeApproval = async (application: CloudSubsidyApplication) => {
    try {
      await updateCloudSubsidyApplicationAPI(application.id, {
        status: 'pending',
        pointsAwarded: 0,
        adminNotes: ''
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

  // 更新申请状态（用于拒绝）
  const handleUpdateStatus = async (applicationId: string, newStatus: 'approved' | 'rejected', pointsAwarded?: number) => {
    try {
      await updateCloudSubsidyApplicationAPI(applicationId, { 
        status: newStatus,
        ...(pointsAwarded && { pointsAwarded })
      });
      
      toast({
        title: "状态更新成功",
        description: `申请已${newStatus === 'approved' ? '批准' : '拒绝'}`,
      });
      
      // 重新加载数据
      loadApplications();
    } catch (error: any) {
      toast({
        title: "更新失败",
        description: error.message || "更新申请状态失败",
        variant: "destructive",
      });
    }
  };

  // 获取状态显示
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />审核中</Badge>;
      case 'approved':
        return <Badge className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />已通过</Badge>;
      case 'rejected':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />已拒绝</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // 获取积分分值显示
  const getPointsDisplay = (application: CloudSubsidyApplication) => {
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

  return (
    <div className="space-y-6">
      {/* 标题和统计 */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Cloud className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">国补上云申请</h1>
            <p className="text-gray-500">管理用户的国补上云补贴申请</p>
          </div>
        </div>
      </div>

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
              <Cloud className="h-8 w-8 text-blue-500" />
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
            <Cloud className="w-5 h-5" />
            国补申请列表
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
              <Cloud className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">暂无申请记录</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>申请ID</TableHead>
                  <TableHead>活动名称</TableHead>
                  <TableHead>用户信息</TableHead>
                  <TableHead>订单号</TableHead>
                  <TableHead>积分分值</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>申请时间</TableHead>
                  <TableHead>审核</TableHead>
                  <TableHead>审核时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((application) => (
                  <TableRow key={application.id}>
                    <TableCell className="font-mono text-sm">
                      {application.id.slice(-8)}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{application.activityTitle}</p>
                        <p className="text-sm text-gray-500">{application.cloudProvider} - {application.serviceType}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{application.userName}</p>
                        {application.userPhone && (
                          <p className="text-sm text-gray-500">{application.userPhone}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono">
                      {application.orderNumber}
                    </TableCell>
                    <TableCell>
                      {getPointsDisplay(application)}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(application.status)}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p>{new Date(application.createdAt).toLocaleDateString()}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(application.createdAt).toLocaleTimeString()}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2 items-center">
                        <Select 
                          key={`select-${application.id}-${selectKey}`}
                          onValueChange={(value) => handleAuditAction(application, value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue placeholder="请选择" />
                          </SelectTrigger>
                          <SelectContent>
                            {application.status === 'pending' && (
                              <>
                                <SelectItem value="approved">审核通过</SelectItem>
                                <SelectItem value="rejected">审核不通过</SelectItem>
                              </>
                            )}
                            {(application.status === 'approved' || application.status === 'rejected') && (
                              <SelectItem value="revoke">撤销</SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                    </TableCell>
                    <TableCell>
                      {application.status !== 'pending' && application.updatedAt ? (
                        <div>
                          <p>{new Date(application.updatedAt).toLocaleDateString()}</p>
                          <p className="text-sm text-gray-500">
                            {new Date(application.updatedAt).toLocaleTimeString()}
                          </p>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* 分页 */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            上一页
          </Button>
          <span className="flex items-center px-4">
            第 {currentPage} 页，共 {totalPages} 页
          </span>
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            下一页
          </Button>
        </div>
      )}

      {/* 审核弹窗 */}
      <Dialog open={showApprovalDialog} onOpenChange={setShowApprovalDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>审核国补申请</DialogTitle>
            <DialogDescription>
              请填写要奖励给用户的积分数量
            </DialogDescription>
          </DialogHeader>

          {selectedApplication && (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold text-blue-900">{selectedApplication.activityTitle}</h3>
                <p className="text-sm text-blue-700">
                  用户：{selectedApplication.userName}
                </p>
                <p className="text-sm text-blue-700">
                  订单号：{selectedApplication.orderNumber}
                </p>
                {selectedApplication.pointsAwarded && (
                  <p className="text-sm text-blue-700">
                    当前积分：{selectedApplication.pointsAwarded}分
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="pointsToAward">奖励积分 *</Label>
                <Input
                  id="pointsToAward"
                  type="number"
                  placeholder="请输入积分数量"
                  value={pointsToAward}
                  onChange={(e) => setPointsToAward(e.target.value)}
                  min="1"
                />
                <p className="text-xs text-gray-500">
                  建议根据订单金额和补贴比例计算积分数量
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowApprovalDialog(false);
                    setSelectedApplication(null);
                    setPointsToAward('');
                    setSelectKey(prev => prev + 1); // 重置下拉选择框
                  }}
                  className="flex-1"
                >
                  取消
                </Button>
                <Button
                  onClick={handleConfirmApproval}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  确认审核通过
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 拒绝弹窗 */}
      <Dialog open={showRejectionDialog} onOpenChange={setShowRejectionDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>审核不通过</DialogTitle>
            <DialogDescription>
              请填写拒绝理由，说明为什么不通过此申请
            </DialogDescription>
          </DialogHeader>

          {selectedApplication && (
            <div className="space-y-4">
              <div className="p-4 bg-red-50 rounded-lg">
                <h3 className="font-semibold text-red-900">{selectedApplication.activityTitle}</h3>
                <p className="text-sm text-red-700">
                  用户：{selectedApplication.userName}
                </p>
                <p className="text-sm text-red-700">
                  订单号：{selectedApplication.orderNumber}
                </p>
                {selectedApplication.pointsAwarded && (
                  <p className="text-sm text-red-700">
                    当前积分：{selectedApplication.pointsAwarded}分
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="rejectionReason">拒绝理由 *</Label>
                <textarea
                  id="rejectionReason"
                  placeholder="请详细说明拒绝理由..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                  rows={4}
                />
                <p className="text-xs text-gray-500">
                  拒绝理由将发送给申请用户，请详细说明原因
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowRejectionDialog(false);
                    setSelectedApplication(null);
                    setRejectionReason('');
                    setSelectKey(prev => prev + 1); // 重置下拉选择框
                  }}
                  className="flex-1"
                >
                  取消
                </Button>
                <Button
                  onClick={handleConfirmRejection}
                  variant="destructive"
                  className="flex-1"
                >
                  确认审核不通过
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
