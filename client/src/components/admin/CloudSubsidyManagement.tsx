// 国补上云管理组件（完全基于积分管理的成功方案）

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  fetchCloudSubsidyActivitiesFromAPI,
  createCloudSubsidyActivityAPI,
  updateCloudSubsidyActivityAPI,
  toggleCloudSubsidyActivityStatusAPI,
  deleteCloudSubsidyActivityAPI,
  fetchCloudSubsidyStatsFromAPI,
  type CloudSubsidyActivity,
  type CloudSubsidyStats
} from "@/lib/cloudSubsidyApi";
import {
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  Power,
  Cloud,
  Users,
  TrendingUp,
  DollarSign,
  Server,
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

export function CloudSubsidyManagement() {
  const { toast } = useToast();
  const [activities, setActivities] = useState<CloudSubsidyActivity[]>([]);
  const [stats, setStats] = useState<CloudSubsidyStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [providerFilter, setProviderFilter] = useState('');
  const [selectedActivity, setSelectedActivity] = useState<CloudSubsidyActivity | null>(null);
  const [showActivityDetail, setShowActivityDetail] = useState(false);
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [newActivity, setNewActivity] = useState({
    title: '',
    description: '',
    cloudProvider: '',
    serviceType: '',
    subsidyRateMin: 0, // 最小补贴比例
    subsidyRateMax: 0, // 最大补贴比例
    maxSubsidyAmount: 0,
    eligibilityRules: [] as string[],
    requiredDocuments: [] as string[],
    applicationDeadline: '',
    jumpUrl: '' // 国补专属下单链接
  });

  // 加载数据
  const loadActivities = async () => {
    try {
      setLoading(true);
      const activitiesData = await fetchCloudSubsidyActivitiesFromAPI(statusFilter, providerFilter, searchTerm);
      setActivities(activitiesData);
      
      toast({
        title: "加载成功",
        description: `已加载 ${activitiesData.length} 个国补上云活动`,
      });
    } catch (error) {
      toast({
        title: "加载失败",
        description: "无法加载国补上云活动数据",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const statsData = await fetchCloudSubsidyStatsFromAPI();
      setStats(statsData);
    } catch (error) {
      console.error("加载统计数据失败:", error);
    }
  };

  // 创建活动
  const handleCreateActivity = async () => {
    // 详细的表单验证
    if (!newActivity.title || newActivity.title.trim().length < 2) {
      toast({
        title: "创建失败",
        description: "活动标题至少需要2个字符",
        variant: "destructive",
      });
      return;
    }

    if (!newActivity.description || newActivity.description.trim().length < 5) {
      toast({
        title: "创建失败", 
        description: "活动描述至少需要5个字符",
        variant: "destructive",
      });
      return;
    }

    if (!newActivity.cloudProvider) {
      toast({
        title: "创建失败",
        description: "请选择云服务商",
        variant: "destructive",
      });
      return;
    }

    if (!newActivity.serviceType || newActivity.serviceType.trim().length < 2) {
      toast({
        title: "创建失败",
        description: "服务类型至少需要2个字符",
        variant: "destructive",
      });
      return;
    }

    if (!newActivity.subsidyRateMin || newActivity.subsidyRateMin <= 0 || newActivity.subsidyRateMin > 100) {
      toast({
        title: "创建失败",
        description: "最小补贴比例必须是1-100之间的数字",
        variant: "destructive",
      });
      return;
    }

    if (!newActivity.subsidyRateMax || newActivity.subsidyRateMax <= 0 || newActivity.subsidyRateMax > 100) {
      toast({
        title: "创建失败",
        description: "最大补贴比例必须是1-100之间的数字",
        variant: "destructive",
      });
      return;
    }

    if (newActivity.subsidyRateMin > newActivity.subsidyRateMax) {
      toast({
        title: "创建失败",
        description: "最小补贴比例不能大于最大补贴比例",
        variant: "destructive",
      });
      return;
    }

    if (!newActivity.maxSubsidyAmount || newActivity.maxSubsidyAmount <= 0) {
      toast({
        title: "创建失败",
        description: "最大补贴金额必须大于0",
        variant: "destructive",
      });
      return;
    }

    if (!newActivity.applicationDeadline) {
      toast({
        title: "创建失败",
        description: "请设置申请截止时间",
        variant: "destructive",
      });
      return;
    }

    try {
      await createCloudSubsidyActivityAPI(newActivity);
      toast({
        title: "创建成功",
        description: `国补上云活动"${newActivity.title}"已创建`,
      });
      
      await loadActivities();
      await loadStats();
      setShowActivityForm(false);
      setNewActivity({
        title: '',
        description: '',
        cloudProvider: '',
        serviceType: '',
        subsidyRateMin: 0, // 最小补贴比例
        subsidyRateMax: 0, // 最大补贴比例
        maxSubsidyAmount: 0,
        eligibilityRules: [],
        requiredDocuments: [],
        applicationDeadline: '',
        jumpUrl: '' // 国补专属下单链接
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
        await toggleCloudSubsidyActivityStatusAPI(activityId);
        toast({ title: "操作成功", description: "活动状态已切换" });
      } else if (action === 'delete') {
        await deleteCloudSubsidyActivityAPI(activityId);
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
      activity.cloudProvider.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.serviceType.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || activity.status === statusFilter;
    const matchesProvider = !providerFilter || activity.cloudProvider === providerFilter;
    
    return matchesSearch && matchesStatus && matchesProvider;
  });

  useEffect(() => {
    loadActivities();
    loadStats();
  }, [statusFilter, providerFilter, searchTerm]);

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
                <Cloud className="h-8 w-8 text-blue-500" />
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
                <Server className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">参与企业</p>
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
                  <p className="text-sm font-medium text-slate-600">补贴总额</p>
                  <p className="text-2xl font-bold text-blue-600">¥{stats.totalSubsidyPaid.toLocaleString()}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-blue-500" />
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
              <CardTitle>国补上云管理</CardTitle>
              <CardDescription>管理政府补贴的云服务上云活动</CardDescription>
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
                  placeholder="搜索活动、云服务商..."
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
                value={providerFilter}
                onChange={(e) => setProviderFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg"
              >
                <option value="">全部云服务商</option>
                <option value="阿里云">阿里云</option>
                <option value="腾讯云">腾讯云</option>
                <option value="华为云">华为云</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-500">加载国补上云活动数据中...</p>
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
                          <Badge variant="outline">{activity.cloudProvider}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">{activity.serviceType} - 补贴比例: {activity.subsidyRateMin === activity.subsidyRateMax ? `${activity.subsidyRateMin}%` : `${activity.subsidyRateMin}-${activity.subsidyRateMax}%`}</p>
                        <p className="text-sm text-gray-500">最大补贴: ¥{activity.maxSubsidyAmount} | 参与企业: {activity.participantCount}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          截止时间: {new Date(activity.applicationDeadline).toLocaleDateString()}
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
              <h3 className="text-lg font-semibold">创建国补上云活动</h3>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setShowActivityForm(false)}
              >
                ×
              </Button>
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
                    placeholder="请输入活动标题，至少2个字符"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">云服务商</label>
                  <select 
                    value={newActivity.cloudProvider}
                    onChange={(e) => setNewActivity(prev => ({...prev, cloudProvider: e.target.value}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                  >
                    <option value="">请选择云服务商</option>
                    <option value="阿里云">阿里云</option>
                    <option value="腾讯云">腾讯云</option>
                    <option value="华为云">华为云</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">服务类型</label>
                  <input 
                    type="text" 
                    value={newActivity.serviceType}
                    onChange={(e) => setNewActivity(prev => ({...prev, serviceType: e.target.value}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="如：ECS、RDS、CDN（至少2个字符）"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">申请截止时间</label>
                  <input 
                    type="datetime-local" 
                    value={newActivity.applicationDeadline}
                    onChange={(e) => setNewActivity(prev => ({...prev, applicationDeadline: e.target.value}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">补贴比例区间 (%)</label>
                  <div className="flex gap-2 items-center">
                    <input 
                      type="number" 
                      value={newActivity.subsidyRateMin || ''}
                      onChange={(e) => {
                        const value = parseFloat(e.target.value);
                        if (!isNaN(value) && value >= 0 && value <= 100) {
                          setNewActivity(prev => ({...prev, subsidyRateMin: value}));
                        } else if (e.target.value === '') {
                          setNewActivity(prev => ({...prev, subsidyRateMin: 0}));
                        }
                      }}
                      className="flex-1 mt-1 px-3 py-2 border rounded-lg"
                      placeholder="最小值"
                      min="0"
                      max="100"
                      step="0.1"
                    />
                    <span className="text-gray-500 mt-1">-</span>
                    <input 
                      type="number" 
                      value={newActivity.subsidyRateMax || ''}
                      onChange={(e) => {
                        const value = parseFloat(e.target.value);
                        if (!isNaN(value) && value >= 0 && value <= 100) {
                          setNewActivity(prev => ({...prev, subsidyRateMax: value}));
                        } else if (e.target.value === '') {
                          setNewActivity(prev => ({...prev, subsidyRateMax: 0}));
                        }
                      }}
                      className="flex-1 mt-1 px-3 py-2 border rounded-lg"
                      placeholder="最大值"
                      min="0"
                      max="100"
                      step="0.1"
                    />
                  </div>
                  <small className="text-gray-500 text-xs mt-1">请输入补贴比例区间，如：30-50</small>
                </div>
                <div>
                  <label className="text-sm font-medium">最大补贴金额 (元)</label>
                  <input 
                    type="number" 
                    value={newActivity.maxSubsidyAmount || ''}
                    onChange={(e) => setNewActivity(prev => ({...prev, maxSubsidyAmount: parseFloat(e.target.value) || 0}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="最大补贴金额"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">活动描述</label>
                <textarea 
                  value={newActivity.description}
                  onChange={(e) => setNewActivity(prev => ({...prev, description: e.target.value}))}
                  className="w-full mt-1 px-3 py-2 border rounded-lg h-20"
                  placeholder="请详细描述活动内容和补贴政策（至少5个字符）"
                />
                <small className="text-gray-500 text-xs mt-1">已输入 {newActivity.description.length} 个字符</small>
              </div>

              <div>
                <label className="text-sm font-medium">国补专属下单链接</label>
                <input 
                  type="url" 
                  value={newActivity.jumpUrl}
                  onChange={(e) => setNewActivity(prev => ({...prev, jumpUrl: e.target.value}))}
                  className="w-full mt-1 px-3 py-2 border rounded-lg"
                  placeholder="https://example.com/subsidy-order（可选）"
                />
                <small className="text-gray-500 text-xs mt-1">用户点击"国补专属下单链接"按钮时跳转的网址</small>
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
