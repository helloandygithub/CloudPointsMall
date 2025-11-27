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
  Activity,
  Search,
  Download,
  Plus,
  Edit,
  Pause,
  Play,
  Trash2,
  Users,
  Coins,
  Calendar,
  Eye,
  DollarSign
} from "lucide-react";

export function SubsidyActivityManagement() {
  const { toast } = useToast();
  const [activities, setActivities] = useState<SubsidyActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // 加载补贴活动数据
  const loadSubsidyActivities = async () => {
    try {
      setLoading(true);
      console.log('🔄 管理后台加载补贴活动数据...');
      const subsidyActivities = await fetchSubsidyActivitiesFromAPI();
      setActivities(subsidyActivities);
    } catch (error) {
      console.error("Failed to load subsidy activities:", error);
      toast({
        title: "加载失败",
        description: "无法加载补贴活动数据",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubsidyActivities();
  }, []);

  // 筛选活动
  const filteredActivities = activities.filter(activity => {
    const matchesSearch = !searchTerm || 
      activity.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || activity.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载补贴活动数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 补贴活动统计 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">总活动数</p>
                <p className="text-3xl font-bold text-blue-700">{activities.length}</p>
                <p className="text-xs text-slate-500 mt-1">补贴活动</p>
              </div>
              <Activity className="h-8 w-8 text-blue-500" />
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

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium">总参与人数</p>
                <p className="text-3xl font-bold text-orange-700">{activities.reduce((sum, a) => sum + a.currentParticipants, 0).toLocaleString()}</p>
                <p className="text-xs text-slate-500 mt-1">累计参与</p>
              </div>
              <Users className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">总预算</p>
                <p className="text-3xl font-bold text-purple-700">{activities.reduce((sum, a) => sum + (a.totalBudget || 0), 0).toLocaleString()}</p>
                <p className="text-xs text-slate-500 mt-1">积分预算</p>
              </div>
              <Coins className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 操作栏 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                新建补贴活动
              </Button>
              <Button variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                导出数据
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="搜索活动..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">全部状态</option>
                <option value="active">进行中</option>
                <option value="paused">已暂停</option>
                <option value="ended">已结束</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 补贴活动列表 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            补贴活动管理
          </CardTitle>
          <CardDescription>管理平台补贴活动，包括注册奖励、节日补贴等</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredActivities.map((activity) => (
              <div key={activity.id} className="border rounded-lg p-4 hover:bg-slate-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">{activity.name}</h3>
                      <Badge variant={activity.status === 'active' ? 'default' : activity.status === 'paused' ? 'secondary' : 'outline'}>
                        {activity.status === 'active' ? '进行中' : activity.status === 'paused' ? '已暂停' : '已结束'}
                      </Badge>
                      <Badge className="bg-green-500 hover:bg-green-600 text-white">
                        +{activity.pointsReward} 积分
                      </Badge>
                    </div>

                    <p className="text-slate-600 mb-3">{activity.description}</p>

                    <div className="grid md:grid-cols-4 gap-4 text-sm text-slate-500 mb-3">
                      <div>
                        <span className="font-medium">参与人数:</span>
                        <span className="ml-1">{activity.currentParticipants.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="font-medium">预算:</span>
                        <span className="ml-1">{activity.totalBudget?.toLocaleString() || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="font-medium">已使用:</span>
                        <span className="ml-1">{activity.usedBudget?.toLocaleString() || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="font-medium">显示顺序:</span>
                        <span className="ml-1">{activity.displayOrder || 'N/A'}</span>
                      </div>
                    </div>

                    <div className="text-sm text-slate-500">
                      <span className="font-medium">活动时间:</span>
                      <span className="ml-1">
                        {new Date(activity.startDate).toLocaleDateString()} - {new Date(activity.endDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="ghost">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Edit className="h-4 w-4" />
                    </Button>
                    {activity.status === 'active' ? (
                      <Button size="sm" variant="ghost" className="text-orange-600">
                        <Pause className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button size="sm" variant="ghost" className="text-green-600">
                        <Play className="h-4 w-4" />
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" className="text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
