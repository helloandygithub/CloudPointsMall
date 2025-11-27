import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { addPointsActivity, getPointsActivitiesForAdmin, updatePointsActivity, deletePointsActivity, type PointsActivity } from "@/lib/pointsActivities";
import { fetchActivitiesFromAPI, createActivityAPI, updateActivityAPI, deleteActivityAPI } from "@/lib/activitiesApi";
import { SimpleCloudSubsidyForm } from "./SimpleCloudSubsidyForm";
import {
  Coins,
  Cloud,
  Camera,
  Calendar,
  Users,
  TrendingUp,
  Plus,
  Edit,
  Trash2,
  Play,
  Pause
} from "lucide-react";


export function PointsActivityManagement() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCloudSubsidyForm, setShowCloudSubsidyForm] = useState(false);
  const [editingActivity, setEditingActivity] = useState<PointsActivity | null>(null);
  const [newActivity, setNewActivity] = useState<Partial<PointsActivity>>({
    name: '',
    type: 'custom',
    category: 'points',
    description: '',
    pointsReward: 0,
    maxParticipants: undefined,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    rules: [''],
    conditions: [''],
    benefits: [''],
    status: 'draft',
    frontendVisible: true,
    displayOrder: 1
  });
  const [activities, setActivities] = useState<PointsActivity[]>([]);

  const loadActivitiesData = async () => {
    setLoading(true);
    try {
      console.log('🔄 管理后台加载活动数据...');
      // 从真实API获取活动数据
      const apiActivities = await fetchActivitiesFromAPI();
      console.log('✅ 管理后台获取到活动:', apiActivities.length);
      setActivities(apiActivities);
      
      toast({
        title: "加载成功",
        description: `已加载 ${apiActivities.length} 个活动`,
      });
    } catch (error) {
      console.error("❌ 管理后台加载活动失败:", error);
      toast({
        title: "加载失败",
        description: "无法加载活动数据，请检查网络连接",
        variant: "destructive",
      });
      // 降级到本地数据
      const localActivities = getPointsActivitiesForAdmin();
      setActivities(localActivities);
    } finally {
      setLoading(false);
    }
  };

  // 处理国补上云活动创建
  const handleCreateCloudSubsidyActivity = async (activityData: any) => {
    try {
      console.log('🆕 创建国补上云活动...', activityData);
      
      // 转换为前端API客户端期望的格式
      const standardActivityData = {
        title: activityData.title,
        guideText: `${activityData.description} (${activityData.cloudProvider} ${activityData.serviceType}) - 补贴比例：${activityData.subsidyRateMin}%-${activityData.subsidyRateMax}%，最大补贴：¥${activityData.maxSubsidyAmount}`,
        type: 'link_order' as const,
        rewardPoints: '0', // 国补上云活动不直接给积分
        status: activityData.status === 'active' ? 'ongoing' as const : 'ended' as const,
        sort: 1
      };
      
      await createActivityAPI(standardActivityData);
      console.log('✅ 国补上云活动创建成功');
      
      // 重新加载活动列表
      await loadActivitiesData();
      
      setShowCloudSubsidyForm(false);
      
    } catch (error: any) {
      console.error('❌ 创建国补上云活动失败:', error);
      throw error; // 让表单组件处理错误显示
    }
  };

  // 创建或编辑活动
  const handleCreateActivity = async () => {
    // 如果是编辑模式，调用编辑函数
    if (editingActivity) {
      return handleSaveEditActivity();
    }
    if (!newActivity.name || !newActivity.description || !newActivity.pointsReward) {
      toast({
        title: "创建失败",
        description: "请填写完整的活动信息",
        variant: "destructive",
      });
      return;
    }

    try {
      console.log('🆕 管理后台创建活动...');
      
      // 调用真实API创建活动
      const activityData = {
        title: newActivity.name!,
        guideText: newActivity.description!,
        type: newActivity.type === 'cloud_subsidy' ? 'link_order' as const : 'screenshot' as const,
        rewardPoints: newActivity.pointsReward!.toString(),
        status: newActivity.status === 'active' ? 'ongoing' as const : 'ended' as const,
        sort: newActivity.displayOrder || 1
      };
      
      await createActivityAPI(activityData);
      console.log('✅ 管理后台创建活动成功');
      
      toast({
        title: "创建成功",
        description: `活动"${newActivity.name}"已创建`,
      });
      
      // 重新加载活动列表
      await loadActivitiesData();
      
      setShowCreateModal(false);
      setNewActivity({
        name: '',
        type: 'custom',
        category: 'points',
        description: '',
        pointsReward: 0,
        maxParticipants: undefined,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        rules: [''],
        conditions: [''],
        benefits: [''],
        status: 'draft',
        frontendVisible: true,
        displayOrder: 1
      });
    } catch (error: any) {
      console.error('❌ 管理后台创建活动失败:', error);
      toast({
        title: "创建失败",
        description: error.message || "创建活动时发生错误",
        variant: "destructive",
      });
    }
  };

  // 添加规则
  const addRule = () => {
    setNewActivity(prev => ({
      ...prev,
      rules: [...(prev.rules || []), '']
    }));
  };

  // 删除规则
  const removeRule = (index: number) => {
    setNewActivity(prev => ({
      ...prev,
      rules: prev.rules?.filter((_, i) => i !== index) || []
    }));
  };

  // 更新规则
  const updateRule = (index: number, value: string) => {
    setNewActivity(prev => ({
      ...prev,
      rules: prev.rules?.map((rule, i) => i === index ? value : rule) || []
    }));
  };

  // 添加条件
  const addCondition = () => {
    setNewActivity(prev => ({
      ...prev,
      conditions: [...(prev.conditions || []), '']
    }));
  };

  // 删除条件
  const removeCondition = (index: number) => {
    setNewActivity(prev => ({
      ...prev,
      conditions: prev.conditions?.filter((_, i) => i !== index) || []
    }));
  };

  // 更新条件
  const updateCondition = (index: number, value: string) => {
    setNewActivity(prev => ({
      ...prev,
      conditions: prev.conditions?.map((condition, i) => i === index ? value : condition) || []
    }));
  };

  // 添加福利
  const addBenefit = () => {
    setNewActivity(prev => ({
      ...prev,
      benefits: [...(prev.benefits || []), '']
    }));
  };

  // 删除福利
  const removeBenefit = (index: number) => {
    setNewActivity(prev => ({
      ...prev,
      benefits: prev.benefits?.filter((_, i) => i !== index) || []
    }));
  };

  // 更新福利
  const updateBenefit = (index: number, value: string) => {
    setNewActivity(prev => ({
      ...prev,
      benefits: prev.benefits?.map((benefit, i) => i === index ? value : benefit) || []
    }));
  };

  const handleActivityAction = async (activityId: string, action: 'start' | 'pause' | 'end' | 'delete') => {
    try {
      console.log(`🎯 管理后台执行活动操作: ${action} for ${activityId}`);
      
      if (action === 'delete') {
        await deleteActivityAPI(activityId);
        toast({
          title: "删除成功",
          description: "活动已删除",
        });
      } else {
        const statusMap = {
          start: 'ongoing' as const,
          pause: 'ended' as const,
          end: 'ended' as const
        };
        
        await updateActivityAPI(activityId, { status: statusMap[action] });
        toast({
          title: "操作成功",
          description: `活动${action === 'start' ? '启动' : action === 'pause' ? '暂停' : '结束'}成功`,
        });
      }
      
      // 重新加载活动列表
      await loadActivitiesData();
      
    } catch (error: any) {
      console.error(`❌ 管理后台活动操作失败:`, error);
      toast({
        title: "操作失败",
        description: error.message || "操作活动时发生错误",
        variant: "destructive",
      });
    }
  };

  // 编辑活动
  const handleEditActivity = (activity: PointsActivity) => {
    setEditingActivity(activity);
    setNewActivity({
      name: activity.name,
      type: activity.type,
      category: activity.category,
      description: activity.description,
      pointsReward: activity.pointsReward,
      maxParticipants: activity.maxParticipants,
      startDate: activity.startDate,
      endDate: activity.endDate,
      rules: activity.rules || [''],
      conditions: activity.conditions || [''],
      benefits: activity.benefits || [''],
      status: activity.status,
      frontendVisible: activity.frontendVisible,
      displayOrder: activity.displayOrder
    });
    setShowCreateModal(true);
  };

  // 保存编辑的活动
  const handleSaveEditActivity = async () => {
    if (!editingActivity || !newActivity.name || !newActivity.description || !newActivity.pointsReward) {
      toast({
        title: "保存失败",
        description: "请填写完整的活动信息",
        variant: "destructive",
      });
      return;
    }

    try {
      console.log('📝 管理后台编辑活动...');
      
      const updateData = {
        title: newActivity.name!,
        guideText: newActivity.description!,
        type: newActivity.type === 'cloud_subsidy' ? 'link_order' as const : 'screenshot' as const,
        rewardPoints: newActivity.pointsReward!.toString(),
        status: newActivity.status === 'active' ? 'ongoing' as const : 'ended' as const,
        sort: newActivity.displayOrder || 1
      };
      
      await updateActivityAPI(editingActivity.id, updateData);
      console.log('✅ 管理后台编辑活动成功');
      
      toast({
        title: "保存成功",
        description: `活动"${newActivity.name}"已更新`,
      });
      
      // 重新加载活动列表
      await loadActivitiesData();
      
      setShowCreateModal(false);
      setEditingActivity(null);
      setNewActivity({
        name: '',
        type: 'custom',
        category: 'points',
        description: '',
        pointsReward: 0,
        maxParticipants: undefined,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        rules: [''],
        conditions: [''],
        benefits: [''],
        status: 'draft',
        frontendVisible: true,
        displayOrder: 1
      });
    } catch (error: any) {
      console.error('❌ 管理后台编辑活动失败:', error);
      toast({
        title: "保存失败",
        description: error.message || "保存活动时发生错误",
        variant: "destructive",
      });
    }
  };

  const getActivityIcon = (type: string) => {
    const iconMap = {
      cloud_subsidy: Cloud,
      share_order: Camera,
      daily_checkin: Calendar,
      referral: Users,
      custom: Coins
    };
    return iconMap[type as keyof typeof iconMap] || Coins;
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      draft: { variant: 'outline' as const, label: '草稿' },
      active: { variant: 'default' as const, label: '进行中' },
      ongoing: { variant: 'default' as const, label: '进行中' },
      ended: { variant: 'destructive' as const, label: '已结束' }
    };
    const config = statusConfig[status as keyof typeof statusConfig];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  useEffect(() => {
    loadActivitiesData();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载活动数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 活动统计 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">总活动数</p>
                <p className="text-3xl font-bold text-blue-700">{activities.length}</p>
                <p className="text-xs text-slate-500 mt-1">积分活动</p>
              </div>
              <Coins className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">进行中</p>
                <p className="text-3xl font-bold text-green-700">{activities.filter(a => a.status === 'active').length}</p>
                <p className="text-xs text-slate-500 mt-1">活跃活动</p>
              </div>
              <Play className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">总参与人数</p>
                <p className="text-3xl font-bold text-purple-700">{activities.reduce((sum, a) => sum + a.currentParticipants, 0)}</p>
                <p className="text-xs text-slate-500 mt-1">累计参与</p>
              </div>
              <Users className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium">积分发放</p>
                <p className="text-3xl font-bold text-orange-700">{(activities.reduce((sum, a) => sum + (a.pointsReward * a.currentParticipants), 0) / 10000).toFixed(1)}万</p>
                <p className="text-xs text-slate-500 mt-1">累计发放</p>
              </div>
              <TrendingUp className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 操作栏 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => setShowCreateModal(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                创建活动
              </Button>
              <Button 
                onClick={() => setShowCloudSubsidyForm(true)} 
                className="gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                <Cloud className="h-4 w-4" />
                创建国补上云活动
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 活动列表 */}
      <div className="grid gap-4">
        {activities.map((activity) => {
          const Icon = getActivityIcon(activity.type);
          return (
            <Card key={activity.id} className="border-l-4 border-l-blue-500">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="p-3 bg-blue-100 rounded-full">
                      <Icon className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold">{activity.name}</h3>
                        {getStatusBadge(activity.status)}
                      </div>
                      <p className="text-slate-600 mb-3">{activity.description}</p>
                      
                      <div className="grid md:grid-cols-3 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-slate-500">积分奖励</p>
                          <p className="font-semibold text-orange-600">{activity.pointsReward} 积分</p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-500">参与人数</p>
                          <p className="font-semibold">
                            {activity.currentParticipants}
                            {activity.maxParticipants && ` / ${activity.maxParticipants}`}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-500">活动期间</p>
                          <p className="text-sm">{activity.startDate} 至 {activity.endDate}</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-medium text-slate-700 mb-2">活动规则:</p>
                        <ul className="text-sm text-slate-600 space-y-1">
                          {activity.rules.map((rule, index) => (
                            <li key={index} className="flex items-start gap-2">
                              <span className="text-blue-500 mt-1">•</span>
                              <span>{rule}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline">
                      <Edit className="h-4 w-4" />
                    </Button>
                    {activity.status === 'active' ? (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleActivityAction(activity.id, 'pause')}
                      >
                        <Pause className="h-4 w-4" />
                      </Button>
                    ) : activity.status === 'ended' ? (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleActivityAction(activity.id, 'start')}
                      >
                        <Play className="h-4 w-4" />
                      </Button>
                    ) : null}
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="text-red-600"
                      onClick={() => handleActivityAction(activity.id, 'delete')}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 创建活动弹窗 */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-96 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">创建积分活动</h3>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setShowCreateModal(false)}
              >
                ×
              </Button>
            </div>
            
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">活动名称</label>
                  <input 
                    type="text" 
                    value={newActivity.name || ''}
                    onChange={(e) => setNewActivity(prev => ({...prev, name: e.target.value}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="请输入活动名称"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">活动类型</label>
                  <select 
                    value={newActivity.type}
                    onChange={(e) => setNewActivity(prev => ({...prev, type: e.target.value as any}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                  >
                    <option value="custom">自定义活动</option>
                    <option value="cloud_subsidy">国补上云</option>
                    <option value="share_order">晒单领积分</option>
                    <option value="daily_checkin">每日签到</option>
                    <option value="referral">推荐奖励</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">活动描述</label>
                <textarea 
                  value={newActivity.description || ''}
                  onChange={(e) => setNewActivity(prev => ({...prev, description: e.target.value}))}
                  className="w-full mt-1 px-3 py-2 border rounded-lg h-20"
                  placeholder="请输入活动描述"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">积分奖励</label>
                  <input 
                    type="number" 
                    value={newActivity.pointsReward || 0}
                    onChange={(e) => setNewActivity(prev => ({...prev, pointsReward: parseInt(e.target.value) || 0}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="积分数量"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">最大参与人数</label>
                  <input 
                    type="number" 
                    value={newActivity.maxParticipants || ''}
                    onChange={(e) => setNewActivity(prev => ({...prev, maxParticipants: e.target.value ? parseInt(e.target.value) : undefined}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="不限制请留空"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">开始日期</label>
                  <input 
                    type="date" 
                    value={newActivity.startDate}
                    onChange={(e) => setNewActivity(prev => ({...prev, startDate: e.target.value}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">结束日期</label>
                  <input 
                    type="date" 
                    value={newActivity.endDate}
                    onChange={(e) => setNewActivity(prev => ({...prev, endDate: e.target.value}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">活动规则</label>
                <div className="space-y-2 mt-1">
                  {newActivity.rules?.map((rule, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input 
                        type="text" 
                        value={rule}
                        onChange={(e) => updateRule(index, e.target.value)}
                        className="flex-1 px-3 py-2 border rounded-lg"
                        placeholder={`规则 ${index + 1}`}
                      />
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => removeRule(index)}
                        className="text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={addRule}
                    className="gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    添加规则
                  </Button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">活动状态</label>
                <select 
                  value={newActivity.status}
                  onChange={(e) => setNewActivity(prev => ({...prev, status: e.target.value as any}))}
                  className="w-full mt-1 px-3 py-2 border rounded-lg"
                >
                  <option value="draft">草稿</option>
                  <option value="active">立即发布</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <Button onClick={handleCreateActivity} className="flex-1">
                创建活动
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowCreateModal(false)}
                className="flex-1"
              >
                取消
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 国补上云活动表单 */}
      {showCloudSubsidyForm && (
        <SimpleCloudSubsidyForm
          onSubmit={handleCreateCloudSubsidyActivity}
          onCancel={() => setShowCloudSubsidyForm(false)}
        />
      )}
    </div>
  );
}
