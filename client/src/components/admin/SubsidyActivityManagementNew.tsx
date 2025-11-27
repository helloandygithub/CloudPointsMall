import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  fetchSubsidyActivitiesFromAPI,
  createSubsidyActivityAPI,
  updateSubsidyActivityAPI,
  deleteSubsidyActivityAPI,
  type SubsidyActivity 
} from "@/lib/subsidyActivitiesApi";
import {
  Plus,
  Edit,
  Trash2,
  DollarSign,
  Users,
  Calendar,
  Tag,
  RefreshCw
} from "lucide-react";

export function SubsidyActivityManagementNew() {
  const { toast } = useToast();
  const [activities, setActivities] = useState<SubsidyActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newActivity, setNewActivity] = useState({
    title: '',
    description: '',
    subsidyAmount: 0,
    originalPrice: 0,
    subsidyPrice: 0,
    category: '',
    eligibilityRules: [''],
    requiredDocuments: [''],
    maxParticipants: undefined as number | undefined,
    status: 'ongoing' as 'ongoing' | 'ended'
  });

  // 加载补贴活动数据
  const loadSubsidyActivities = async () => {
    try {
      setLoading(true);
      console.log('🔄 管理后台加载补贴活动数据...');
      const subsidyActivities = await fetchSubsidyActivitiesFromAPI();
      console.log('✅ 管理后台获取到补贴活动:', subsidyActivities.length);
      console.log('📋 补贴活动详情:', subsidyActivities);
      setActivities(subsidyActivities);
      
      toast({
        title: "加载成功",
        description: `已加载 ${subsidyActivities.length} 个补贴活动`,
      });
    } catch (error) {
      console.error("❌ 管理后台加载补贴活动失败:", error);
      console.error("❌ 错误详情:", error);
      toast({
        title: "加载失败",
        description: "无法加载补贴活动数据，请检查网络连接",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 刷新活动列表
  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      await loadSubsidyActivities();
    } finally {
      setIsRefreshing(false);
    }
  };

  // 删除活动
  const handleDeleteActivity = async (activityId: string, activityTitle: string) => {
    if (!confirm(`确定要删除补贴活动"${activityTitle}"吗？`)) {
      return;
    }

    try {
      console.log('🗑️ 管理后台删除补贴活动:', activityId);
      await deleteSubsidyActivityAPI(activityId);
      
      toast({
        title: "删除成功",
        description: `补贴活动"${activityTitle}"已删除`,
      });
      
      // 重新加载活动列表
      await loadSubsidyActivities();
    } catch (error: any) {
      console.error('❌ 管理后台删除补贴活动失败:', error);
      toast({
        title: "删除失败",
        description: error.message || "删除补贴活动时发生错误",
        variant: "destructive",
      });
    }
  };

  // 创建活动
  const handleCreateActivity = async () => {
    // 详细的表单验证
    const errors = [];
    
    if (!newActivity.title.trim()) errors.push("活动标题");
    if (!newActivity.description.trim()) errors.push("活动描述");
    if (!newActivity.category.trim()) errors.push("活动类别");
    
    if (errors.length > 0) {
      toast({
        title: "创建失败",
        description: `请填写：${errors.join("、")}`,
        variant: "destructive",
      });
      return;
    }

    // 价格验证
    const priceErrors = [];
    if (newActivity.originalPrice <= 0) priceErrors.push("原价");
    if (newActivity.subsidyAmount <= 0) priceErrors.push("补贴金额");
    if (newActivity.subsidyPrice <= 0) priceErrors.push("补贴后价格");
    
    if (priceErrors.length > 0) {
      toast({
        title: "创建失败",
        description: `请填写正确的${priceErrors.join("、")}（必须大于0）`,
        variant: "destructive",
      });
      return;
    }

    // 逻辑验证
    if (newActivity.subsidyPrice >= newActivity.originalPrice) {
      toast({
        title: "创建失败",
        description: "补贴后价格应该小于原价",
        variant: "destructive",
      });
      return;
    }

    try {
      console.log('🆕 管理后台创建补贴活动...');
      
      const activityData = {
        title: newActivity.title,
        description: newActivity.description,
        subsidyAmount: newActivity.subsidyAmount,
        originalPrice: newActivity.originalPrice,
        subsidyPrice: newActivity.subsidyPrice,
        category: newActivity.category,
        eligibilityRules: newActivity.eligibilityRules.filter(rule => rule.trim()),
        requiredDocuments: newActivity.requiredDocuments.filter(doc => doc.trim()),
        maxParticipants: newActivity.maxParticipants,
        status: newActivity.status
      };
      
      await createSubsidyActivityAPI(activityData);
      console.log('✅ 管理后台创建补贴活动成功');
      
      toast({
        title: "创建成功",
        description: `补贴活动"${newActivity.title}"已创建`,
      });
      
      // 重新加载活动列表
      await loadSubsidyActivities();
      
      // 关闭弹窗并重置表单
      setShowCreateModal(false);
      setNewActivity({
        title: '',
        description: '',
        subsidyAmount: 0,
        originalPrice: 0,
        subsidyPrice: 0,
        category: '',
        eligibilityRules: [''],
        requiredDocuments: [''],
        maxParticipants: undefined,
        status: 'ongoing'
      });
    } catch (error: any) {
      console.error('❌ 管理后台创建补贴活动失败:', error);
      toast({
        title: "创建失败",
        description: error.message || "创建补贴活动时发生错误",
        variant: "destructive",
      });
    }
  };

  // 切换活动状态
  const handleToggleStatus = async (activity: SubsidyActivity) => {
    try {
      const newStatus = activity.status === 'ongoing' ? 'ended' : 'ongoing';
      console.log('🔄 管理后台切换补贴活动状态:', activity.id, newStatus);
      
      await updateSubsidyActivityAPI(activity.id, { status: newStatus });
      
      toast({
        title: "状态更新成功",
        description: `补贴活动"${activity.title}"已${newStatus === 'ongoing' ? '启动' : '结束'}`,
      });
      
      // 重新加载活动列表
      await loadSubsidyActivities();
    } catch (error: any) {
      console.error('❌ 管理后台切换补贴活动状态失败:', error);
      toast({
        title: "状态更新失败",
        description: error.message || "更新活动状态时发生错误",
        variant: "destructive",
      });
    }
  };

  // 获取状态徽章
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      ongoing: { variant: 'default' as const, label: '进行中' },
      ended: { variant: 'destructive' as const, label: '已结束' }
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.ended;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  // 格式化金额
  const formatAmount = (amount: number) => {
    return `¥${amount.toLocaleString()}`;
  };

  useEffect(() => {
    loadSubsidyActivities();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>加载补贴活动数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 头部 */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">补贴活动管理</h2>
          <p className="text-muted-foreground">管理政府和平台补贴活动</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            {isRefreshing ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                刷新中...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                刷新
              </>
            )}
          </Button>
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            创建补贴活动
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总活动数</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activities.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">进行中</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {activities.filter(a => a.status === 'ongoing').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">已结束</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">
              {activities.filter(a => a.status === 'ended').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总参与人数</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {activities.reduce((sum, a) => sum + a.currentParticipants, 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 活动列表 */}
      <Card>
        <CardHeader>
          <CardTitle>补贴活动列表</CardTitle>
          <CardDescription>
            管理所有补贴活动的状态和信息
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activities.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              暂无补贴活动数据
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((activity) => (
                <div key={activity.id} className="border rounded-lg p-4 space-y-3">
                  {/* 活动标题和状态 */}
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <h3 className="font-semibold text-lg">{activity.title}</h3>
                      <p className="text-sm text-muted-foreground">{activity.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(activity.status)}
                      <Badge variant="outline">{activity.category}</Badge>
                    </div>
                  </div>

                  {/* 价格信息 */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">原价:</span>
                      <div className="font-medium text-gray-500 line-through">
                        {formatAmount(activity.originalPrice)}
                      </div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">补贴后:</span>
                      <div className="font-medium text-red-600">
                        {formatAmount(activity.subsidyPrice)}
                      </div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">补贴金额:</span>
                      <div className="font-medium text-green-600">
                        {formatAmount(activity.subsidyAmount)}
                      </div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">折扣:</span>
                      <div className="font-medium text-blue-600">
                        {activity.discountPercentage}% OFF
                      </div>
                    </div>
                  </div>

                  {/* 参与情况 */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">当前参与:</span>
                      <div className="font-medium">{activity.currentParticipants} 人</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">最大参与:</span>
                      <div className="font-medium">
                        {activity.maxParticipants ? `${activity.maxParticipants} 人` : '无限制'}
                      </div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">申请截止:</span>
                      <div className="font-medium">
                        {activity.applicationDeadline 
                          ? new Date(activity.applicationDeadline).toLocaleDateString()
                          : '无限制'
                        }
                      </div>
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex justify-end gap-2 pt-2 border-t">
                    <Button size="sm" variant="outline">
                      <Edit className="h-4 w-4 mr-1" />
                      编辑
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleToggleStatus(activity)}
                    >
                      {activity.status === 'ongoing' ? '结束' : '启动'}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleDeleteActivity(activity.id, activity.title)}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      删除
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 创建补贴活动弹窗 */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">创建补贴活动</h3>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setNewActivity({
                      title: '智能家电补贴活动',
                      description: '购买指定智能家电产品可享受政府补贴优惠',
                      subsidyAmount: 800,
                      originalPrice: 4000,
                      subsidyPrice: 3200,
                      category: '智能家电',
                      eligibilityRules: ['购买指定品牌智能家电', '提供购买发票'],
                      requiredDocuments: ['身份证', '购买发票'],
                      maxParticipants: 1000,
                      status: 'ongoing'
                    });
                  }}
                >
                  填充测试数据
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowCreateModal(false)}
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
                  <label className="text-sm font-medium">活动类别</label>
                  <input 
                    type="text" 
                    value={newActivity.category}
                    onChange={(e) => setNewActivity(prev => ({...prev, category: e.target.value}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="如：家电、数码、汽车等"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">活动描述</label>
                <textarea 
                  value={newActivity.description}
                  onChange={(e) => setNewActivity(prev => ({...prev, description: e.target.value}))}
                  className="w-full mt-1 px-3 py-2 border rounded-lg h-20"
                  placeholder="请输入活动描述"
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium">原价 (元)</label>
                  <input 
                    type="number" 
                    value={newActivity.originalPrice || ''}
                    onChange={(e) => {
                      const originalPrice = parseFloat(e.target.value) || 0;
                      setNewActivity(prev => {
                        const subsidyAmount = originalPrice - prev.subsidyPrice;
                        return {
                          ...prev, 
                          originalPrice,
                          subsidyAmount: subsidyAmount > 0 ? subsidyAmount : 0
                        };
                      });
                    }}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="商品原价"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">补贴金额 (元)</label>
                  <input 
                    type="number" 
                    value={newActivity.subsidyAmount || ''}
                    onChange={(e) => setNewActivity(prev => ({...prev, subsidyAmount: parseFloat(e.target.value) || 0}))}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="补贴金额"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">补贴后价格 (元)</label>
                  <input 
                    type="number" 
                    value={newActivity.subsidyPrice || ''}
                    onChange={(e) => {
                      const subsidyPrice = parseFloat(e.target.value) || 0;
                      setNewActivity(prev => {
                        const subsidyAmount = prev.originalPrice - subsidyPrice;
                        return {
                          ...prev, 
                          subsidyPrice,
                          subsidyAmount: subsidyAmount > 0 ? subsidyAmount : 0
                        };
                      });
                    }}
                    className="w-full mt-1 px-3 py-2 border rounded-lg"
                    placeholder="补贴后价格"
                  />
                </div>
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

              <div>
                <label className="text-sm font-medium">申请条件</label>
                <div className="space-y-2 mt-1">
                  {newActivity.eligibilityRules.map((rule, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input 
                        type="text" 
                        value={rule}
                        onChange={(e) => {
                          const newRules = [...newActivity.eligibilityRules];
                          newRules[index] = e.target.value;
                          setNewActivity(prev => ({...prev, eligibilityRules: newRules}));
                        }}
                        className="flex-1 px-3 py-2 border rounded-lg"
                        placeholder={`条件 ${index + 1}`}
                      />
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => {
                          const newRules = newActivity.eligibilityRules.filter((_, i) => i !== index);
                          setNewActivity(prev => ({...prev, eligibilityRules: newRules}));
                        }}
                        className="text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => setNewActivity(prev => ({...prev, eligibilityRules: [...prev.eligibilityRules, '']}))}
                    className="gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    添加条件
                  </Button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">所需材料</label>
                <div className="space-y-2 mt-1">
                  {newActivity.requiredDocuments.map((doc, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input 
                        type="text" 
                        value={doc}
                        onChange={(e) => {
                          const newDocs = [...newActivity.requiredDocuments];
                          newDocs[index] = e.target.value;
                          setNewActivity(prev => ({...prev, requiredDocuments: newDocs}));
                        }}
                        className="flex-1 px-3 py-2 border rounded-lg"
                        placeholder={`材料 ${index + 1}`}
                      />
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => {
                          const newDocs = newActivity.requiredDocuments.filter((_, i) => i !== index);
                          setNewActivity(prev => ({...prev, requiredDocuments: newDocs}));
                        }}
                        className="text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => setNewActivity(prev => ({...prev, requiredDocuments: [...prev.requiredDocuments, '']}))}
                    className="gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    添加材料
                  </Button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">活动状态</label>
                <select 
                  value={newActivity.status}
                  onChange={(e) => setNewActivity(prev => ({...prev, status: e.target.value as 'ongoing' | 'ended'}))}
                  className="w-full mt-1 px-3 py-2 border rounded-lg"
                >
                  <option value="ongoing">进行中</option>
                  <option value="ended">已结束</option>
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
    </div>
  );
}
