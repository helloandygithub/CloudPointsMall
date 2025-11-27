// 晒单领积分管理组件（完全基于积分管理的成功方案）

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  fetchBillSharingActivitiesFromAPI,
  createBillSharingActivityAPI,
  toggleBillSharingActivityStatusAPI,
  deleteBillSharingActivityAPI,
  fetchBillSharingStatsFromAPI,
  type BillSharingActivity,
  type BillSharingStats
} from "@/lib/billSharingApi";
import {
  Search,
  Plus,
  Eye,
  Power,
  Trash2,
  FileText,
  Users,
  Share2,
  DollarSign,
  Calendar,
  Download
} from "lucide-react";

// 状态颜色映射
const getStatusColor = (status: string) => {
  switch (status) {
    case 'active': return 'bg-green-100 text-green-800';
    case 'inactive': return 'bg-gray-100 text-gray-800';
    case 'expired': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'active': return '进行中';
    case 'inactive': return '已暂停';
    case 'expired': return '已过期';
    default: return '未知状态';
  }
};

export function BillSharingManagement() {
  const { toast } = useToast();
  const [activities, setActivities] = useState<BillSharingActivity[]>([]);
  const [stats, setStats] = useState<BillSharingStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [billTypeFilter, setBillTypeFilter] = useState('');
  const [selectedActivity, setSelectedActivity] = useState<BillSharingActivity | null>(null);
  const [showActivityDetail, setShowActivityDetail] = useState(false);
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [newActivity, setNewActivity] = useState({
    title: '',
    description: '',
    billType: '',
    subsidyPerBill: 0,
    maxBillsPerUser: 0,
    verificationRules: [] as string[],
    sharingPlatforms: [] as string[],
    startDate: '',
    endDate: ''
  });

  // 加载数据
  const loadActivities = async () => {
    try {
      setLoading(true);
      const activitiesData = await fetchBillSharingActivitiesFromAPI(statusFilter, billTypeFilter, searchTerm);
      setActivities(activitiesData);
      
      toast({
        title: "加载成功",
        description: `已加载 ${activitiesData.length} 个晒账单活动`,
      });
    } catch (error) {
      toast({
        title: "加载失败",
        description: "无法加载晒账单活动数据",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const statsData = await fetchBillSharingStatsFromAPI();
      setStats(statsData);
    } catch (error) {
      console.error("加载统计数据失败:", error);
    }
  };

  // 创建活动
  const handleCreateActivity = async () => {
    if (!newActivity.title || !newActivity.billType || newActivity.subsidyPerBill <= 0) {
      toast({
        title: "创建失败",
        description: "请填写完整的活动信息",
        variant: "destructive",
      });
      return;
    }

    try {
      await createBillSharingActivityAPI(newActivity);
      toast({
        title: "创建成功",
        description: `晒账单活动"${newActivity.title}"已创建`,
      });
      
      await loadActivities();
      await loadStats();
      setShowActivityForm(false);
      setNewActivity({
        title: '',
        description: '',
        billType: '',
        subsidyPerBill: 0,
        maxBillsPerUser: 0,
        verificationRules: [],
        sharingPlatforms: [],
        startDate: '',
        endDate: ''
      });
    } catch (error: any) {
      toast({
        title: "创建失败",
        description: error.message || "创建活动时发生错误",
        variant: "destructive",
      });
    }
  };

  // 处理活动操作
  const handleActivityAction = async (activityId: string, action: 'toggle' | 'delete') => {
    try {
      if (action === 'toggle') {
        await toggleBillSharingActivityStatusAPI(activityId);
        toast({ title: "操作成功", description: "活动状态已切换" });
      } else if (action === 'delete') {
        await deleteBillSharingActivityAPI(activityId);
        toast({ title: "操作成功", description: "活动已删除" });
      }
      
      await loadActivities();
      await loadStats();
      
      if (action === 'delete' && selectedActivity?.id === activityId) {
        setShowActivityDetail(false);
        setSelectedActivity(null);
      }
    } catch (error: any) {
      toast({
        title: "操作失败",
        description: error.message || "操作时发生错误",
        variant: "destructive",
      });
    }
  };

  // 筛选活动
  const filteredActivities = activities.filter(activity => {
    const matchesSearch = !searchTerm || 
      activity.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.billType.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || activity.status === statusFilter;
    const matchesBillType = !billTypeFilter || activity.billType === billTypeFilter;
    
    return matchesSearch && matchesStatus && matchesBillType;
  });

  useEffect(() => {
    loadActivities();
    loadStats();
  }, [statusFilter, billTypeFilter, searchTerm]);

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">总活动数</p>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
                <FileText className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">进行中</p>
                  <p className="text-2xl font-bold text-green-600">{stats.active}</p>
                </div>
                <Calendar className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">参与用户</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.totalParticipants}</p>
                </div>
                <Users className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">晒单总数</p>
                  <p className="text-2xl font-bold text-orange-600">{stats.totalBillsShared}</p>
                </div>
                <Share2 className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 主要内容区域 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>晒单领积分管理</CardTitle>
              <CardDescription>管理用户晒单领取积分的活动</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Button 
                className="gap-2"
                onClick={() => setShowActivityForm(true)}
              >
                <Plus className="h-4 w-4" />
                新建活动
              </Button>
              <Button variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                导出数据
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="搜索活动、账单类型..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border rounded-lg w-64"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg"
              >
                <option value="">全部状态</option>
                <option value="active">进行中</option>
                <option value="inactive">已暂停</option>
                <option value="expired">已过期</option>
              </select>
              <select
                value={billTypeFilter}
                onChange={(e) => setBillTypeFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg"
              >
                <option value="">全部账单类型</option>
                <option value="电费">电费</option>
                <option value="水费">水费</option>
                <option value="燃气费">燃气费</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-500">加载晒账单活动数据中...</p>
              </div>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredActivities.map((activity) => (
                <Card key={activity.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold">{activity.title}</h3>
                          <Badge className={getStatusColor(activity.status)}>
                            {getStatusText(activity.status)}
                          </Badge>
                          <Badge variant="outline">{activity.billType}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">每单补贴: ¥{activity.subsidyPerBill} | 每人最多: {activity.maxBillsPerUser}单</p>
                        <p className="text-sm text-gray-500">参与用户: {activity.participantCount} | 晒单总数: {activity.totalBillsShared}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          活动期间: {new Date(activity.startDate).toLocaleDateString()} - {new Date(activity.endDate).toLocaleDateString()}
                        </p>
                      </div>
                      
                      <div className="flex gap-1">
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => {
                            setSelectedActivity(activity);
                            setShowActivityDetail(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        
                        <Button 
                          size="sm" 
                          variant="ghost"
                          className={activity.status === 'active' ? 'text-orange-600' : 'text-green-600'}
                          onClick={() => handleActivityAction(activity.id, 'toggle')}
                        >
                          <Power className="h-4 w-4" />
                        </Button>
                        
                        <Button 
                          size="sm" 
                          variant="ghost"
                          className="text-red-600"
                          onClick={() => handleActivityAction(activity.id, 'delete')}
                        >
                          <Trash2 className="h-4 w-4" />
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

      {/* 创建活动弹窗 */}
      {showActivityForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">创建晒账单活动</h3>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setNewActivity({
                      title: '电费账单晒单领积分',
                      description: '分享您的电费缴费账单，即可获得积分奖励',
                      billType: '电费',
                      subsidyPerBill: 10,
                      maxBillsPerUser: 5,
                      verificationRules: ['账单金额不少于100元', '账单时间为近3个月内', '必须为本人账单'],
                      sharingPlatforms: ['微信朋友圈', '微博', '抖音'],
                      startDate: '2024-12-01T00:00',
                      endDate: '2024-12-31T23:59'
                    });
                  }}
                >
                  填充测试数据
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowActivityForm(false)}
                >
                  ×
                </Button>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">活动标题</label>
                  <input 
                    type="text" 
                    value={newActivity.title}
                    onChange={(e) => setNewActivity(prev => ({...prev, title: e.target.value}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="请输入活动标题"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">账单类型</label>
                  <select 
                    value={newActivity.billType}
                    onChange={(e) => setNewActivity(prev => ({...prev, billType: e.target.value}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                  >
                    <option value="">请选择账单类型</option>
                    <option value="电费">电费</option>
                    <option value="水费">水费</option>
                    <option value="燃气费">燃气费</option>
                    <option value="话费">话费</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">每单补贴金额 (元)</label>
                  <input 
                    type="number" 
                    value={newActivity.subsidyPerBill || ''}
                    onChange={(e) => setNewActivity(prev => ({...prev, subsidyPerBill: parseFloat(e.target.value) || 0}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="每单补贴金额"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">每人最大晒单数</label>
                  <input 
                    type="number" 
                    value={newActivity.maxBillsPerUser || ''}
                    onChange={(e) => setNewActivity(prev => ({...prev, maxBillsPerUser: parseInt(e.target.value) || 0}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="每人最多可晒单数"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">活动开始时间</label>
                  <input 
                    type="datetime-local" 
                    value={newActivity.startDate}
                    onChange={(e) => setNewActivity(prev => ({...prev, startDate: e.target.value}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">活动结束时间</label>
                  <input 
                    type="datetime-local" 
                    value={newActivity.endDate}
                    onChange={(e) => setNewActivity(prev => ({...prev, endDate: e.target.value}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">活动描述</label>
                <textarea 
                  value={newActivity.description}
                  onChange={(e) => setNewActivity(prev => ({...prev, description: e.target.value}))}
                  className="w-full mt-1 px-3 py-2 border rounded-lg h-20"
                  placeholder="请详细描述活动内容和参与规则"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <Button onClick={handleCreateActivity} className="flex-1">
                创建活动
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowActivityForm(false)}
                className="flex-1"
              >
                取消
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
