import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Megaphone,
  Plus,
  Edit,
  Eye,
  Trash2,
  Send,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  Filter,
  Calendar
} from "lucide-react";

interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'system' | 'activity' | 'maintenance' | 'promotion';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'draft' | 'scheduled' | 'published' | 'expired';
  targetAudience: 'all' | 'vip' | 'new_users' | 'active_users';
  publishTime?: string;
  expireTime?: string;
  viewCount: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export function AnnouncementManagement() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const [announcements, setAnnouncements] = useState<Announcement[]>([
    {
      id: '1',
      title: '系统维护通知',
      content: '为了提升系统性能，我们将于今晚23:00-01:00进行系统维护，期间可能影响部分功能使用，敬请谅解。',
      type: 'maintenance',
      priority: 'high',
      status: 'published',
      targetAudience: 'all',
      publishTime: new Date().toISOString(),
      expireTime: new Date(Date.now() + 86400000 * 7).toISOString(),
      viewCount: 1234,
      createdBy: '系统管理员',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: '2',
      title: '新春活动上线',
      content: '新春佳节即将到来，我们为大家准备了丰富的积分活动和优惠券，快来参与吧！活动时间：2024年2月1日-2月29日。',
      type: 'activity',
      priority: 'medium',
      status: 'scheduled',
      targetAudience: 'all',
      publishTime: new Date(Date.now() + 86400000).toISOString(),
      expireTime: new Date(Date.now() + 86400000 * 30).toISOString(),
      viewCount: 0,
      createdBy: '运营专员',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 1800000).toISOString()
    },
    {
      id: '3',
      title: 'VIP会员专享福利',
      content: 'VIP会员可享受专属积分加成、优先客服、专属商品等多重福利，立即升级VIP会员享受更多特权！',
      type: 'promotion',
      priority: 'medium',
      status: 'published',
      targetAudience: 'vip',
      publishTime: new Date(Date.now() - 86400000).toISOString(),
      expireTime: new Date(Date.now() + 86400000 * 14).toISOString(),
      viewCount: 567,
      createdBy: '市场部',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: '4',
      title: '积分规则更新',
      content: '为了更好地服务用户，我们对积分获取和使用规则进行了优化调整，详情请查看积分规则说明。',
      type: 'system',
      priority: 'low',
      status: 'draft',
      targetAudience: 'all',
      viewCount: 0,
      createdBy: '产品经理',
      createdAt: new Date(Date.now() - 172800000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString()
    }
  ]);

  const loadAnnouncements = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      // 这里会调用真实的API获取公告数据
    } catch (error) {
      toast({
        title: "加载失败",
        description: "无法加载公告数据",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAnnouncementAction = (announcementId: string, action: 'publish' | 'unpublish' | 'delete') => {
    switch (action) {
      case 'publish':
        setAnnouncements(prev => prev.map(a => 
          a.id === announcementId 
            ? { ...a, status: 'published', publishTime: new Date().toISOString(), updatedAt: new Date().toISOString() }
            : a
        ));
        break;
      case 'unpublish':
        setAnnouncements(prev => prev.map(a => 
          a.id === announcementId 
            ? { ...a, status: 'draft', updatedAt: new Date().toISOString() }
            : a
        ));
        break;
      case 'delete':
        setAnnouncements(prev => prev.filter(a => a.id !== announcementId));
        break;
    }
    
    const actionText = {
      publish: '发布',
      unpublish: '取消发布',
      delete: '删除'
    };
    
    toast({
      title: "操作成功",
      description: `公告${actionText[action]}成功`,
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      draft: { variant: 'secondary' as const, label: '草稿', icon: Edit },
      scheduled: { variant: 'outline' as const, label: '定时发布', icon: Clock },
      published: { variant: 'default' as const, label: '已发布', icon: CheckCircle },
      expired: { variant: 'destructive' as const, label: '已过期', icon: XCircle }
    };
    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      low: { variant: 'outline' as const, label: '低', color: 'text-green-600' },
      medium: { variant: 'secondary' as const, label: '中', color: 'text-yellow-600' },
      high: { variant: 'destructive' as const, label: '高', color: 'text-orange-600' },
      urgent: { variant: 'destructive' as const, label: '紧急', color: 'text-red-600' }
    };
    const config = priorityConfig[priority as keyof typeof priorityConfig];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getTypeLabel = (type: string) => {
    const typeMap = {
      system: '系统公告',
      activity: '活动公告',
      maintenance: '维护公告',
      promotion: '推广公告'
    };
    return typeMap[type as keyof typeof typeMap] || type;
  };

  const getAudienceLabel = (audience: string) => {
    const audienceMap = {
      all: '全部用户',
      vip: 'VIP用户',
      new_users: '新用户',
      active_users: '活跃用户'
    };
    return audienceMap[audience as keyof typeof audienceMap] || audience;
  };

  const filteredAnnouncements = announcements.filter(announcement => {
    const matchesSearch = !searchTerm || 
      announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      announcement.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || announcement.status === statusFilter;
    const matchesType = !typeFilter || announcement.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const showAnnouncementDetail = (announcement: Announcement) => {
    setSelectedAnnouncement(announcement);
    setShowDetail(true);
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载公告数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 公告统计 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">总公告数</p>
                <p className="text-3xl font-bold text-blue-700">{announcements.length}</p>
                <p className="text-xs text-slate-500 mt-1">全部公告</p>
              </div>
              <Megaphone className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">已发布</p>
                <p className="text-3xl font-bold text-green-700">{announcements.filter(a => a.status === 'published').length}</p>
                <p className="text-xs text-slate-500 mt-1">正在展示</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium">待发布</p>
                <p className="text-3xl font-bold text-orange-700">{announcements.filter(a => a.status === 'draft' || a.status === 'scheduled').length}</p>
                <p className="text-xs text-slate-500 mt-1">草稿+定时</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">总浏览量</p>
                <p className="text-3xl font-bold text-purple-700">{announcements.reduce((sum, a) => sum + a.viewCount, 0).toLocaleString()}</p>
                <p className="text-xs text-slate-500 mt-1">累计浏览</p>
              </div>
              <Eye className="h-8 w-8 text-purple-500" />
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
                创建公告
              </Button>
              <Button variant="outline" className="gap-2">
                <Send className="h-4 w-4" />
                批量发布
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="搜索公告..." 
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
                <option value="draft">草稿</option>
                <option value="scheduled">定时发布</option>
                <option value="published">已发布</option>
                <option value="expired">已过期</option>
              </select>
              <select 
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">全部类型</option>
                <option value="system">系统公告</option>
                <option value="activity">活动公告</option>
                <option value="maintenance">维护公告</option>
                <option value="promotion">推广公告</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 公告列表 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="h-5 w-5" />
            公告管理
          </CardTitle>
          <CardDescription>创建、编辑和管理系统公告</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredAnnouncements.map((announcement) => (
              <div key={announcement.id} className="border rounded-lg p-4 hover:bg-slate-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">{announcement.title}</h3>
                      {getStatusBadge(announcement.status)}
                      {getPriorityBadge(announcement.priority)}
                      <Badge variant="outline">{getTypeLabel(announcement.type)}</Badge>
                    </div>
                    
                    <p className="text-slate-600 mb-3 line-clamp-2">{announcement.content}</p>
                    
                    <div className="grid md:grid-cols-4 gap-4 text-sm text-slate-500 mb-3">
                      <div>
                        <span className="font-medium">目标用户:</span>
                        <span className="ml-1">{getAudienceLabel(announcement.targetAudience)}</span>
                      </div>
                      <div>
                        <span className="font-medium">浏览量:</span>
                        <span className="ml-1">{announcement.viewCount.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="font-medium">创建者:</span>
                        <span className="ml-1">{announcement.createdBy}</span>
                      </div>
                      <div>
                        <span className="font-medium">创建时间:</span>
                        <span className="ml-1">{new Date(announcement.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    {announcement.publishTime && (
                      <div className="text-sm text-slate-500 mb-2">
                        <span className="font-medium">发布时间:</span>
                        <span className="ml-1">{new Date(announcement.publishTime).toLocaleString()}</span>
                        {announcement.expireTime && (
                          <>
                            <span className="mx-2">•</span>
                            <span className="font-medium">过期时间:</span>
                            <span className="ml-1">{new Date(announcement.expireTime).toLocaleString()}</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => showAnnouncementDetail(announcement)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Edit className="h-4 w-4" />
                    </Button>
                    {announcement.status === 'draft' || announcement.status === 'scheduled' ? (
                      <Button 
                        size="sm" 
                        variant="ghost"
                        className="text-green-600"
                        onClick={() => handleAnnouncementAction(announcement.id, 'publish')}
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    ) : announcement.status === 'published' ? (
                      <Button 
                        size="sm" 
                        variant="ghost"
                        className="text-orange-600"
                        onClick={() => handleAnnouncementAction(announcement.id, 'unpublish')}
                      >
                        <XCircle className="h-4 w-4" />
                      </Button>
                    ) : null}
                    <Button 
                      size="sm" 
                      variant="ghost"
                      className="text-red-600"
                      onClick={() => handleAnnouncementAction(announcement.id, 'delete')}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 公告详情弹窗 */}
      {showDetail && selectedAnnouncement && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-96 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">{selectedAnnouncement.title}</h3>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setShowDetail(false)}
              >
                <XCircle className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                {getStatusBadge(selectedAnnouncement.status)}
                {getPriorityBadge(selectedAnnouncement.priority)}
                <Badge variant="outline">{getTypeLabel(selectedAnnouncement.type)}</Badge>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">公告内容</h4>
                <p className="text-slate-600 whitespace-pre-wrap">{selectedAnnouncement.content}</p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">目标用户:</span>
                  <span className="ml-2">{getAudienceLabel(selectedAnnouncement.targetAudience)}</span>
                </div>
                <div>
                  <span className="font-medium">浏览量:</span>
                  <span className="ml-2">{selectedAnnouncement.viewCount.toLocaleString()}</span>
                </div>
                <div>
                  <span className="font-medium">创建者:</span>
                  <span className="ml-2">{selectedAnnouncement.createdBy}</span>
                </div>
                <div>
                  <span className="font-medium">创建时间:</span>
                  <span className="ml-2">{new Date(selectedAnnouncement.createdAt).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
