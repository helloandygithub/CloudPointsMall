import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Home,
  Image as ImageIcon,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Megaphone,
  Grid3X3
} from "lucide-react";

interface Banner {
  id: string;
  title: string;
  image: string;
  link: string;
  description?: string;
  isActive: boolean;
  sortOrder: number;
  startDate?: string;
  endDate?: string;
  createdAt: string;
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'system' | 'activity' | 'maintenance';
  isActive: boolean;
  isTop: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt?: string;
}

interface QuickEntry {
  id: string;
  title: string;
  icon: string;
  link: string;
  description?: string;
  isActive: boolean;
  sortOrder: number;
  bgColor: string;
}

export function HomepageManagement() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'banners' | 'announcements' | 'entries'>('banners');
  const [banners, setBanners] = useState<Banner[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [quickEntries, setQuickEntries] = useState<QuickEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // 加载首页内容数据
  const loadHomepageData = async () => {
    try {
      // 模拟轮播图数据
      const mockBanners: Banner[] = [
        {
          id: '1',
          title: '新用户注册送积分',
          image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=400&fit=crop',
          link: '/register',
          description: '新用户注册即可获得100积分',
          isActive: true,
          sortOrder: 1,
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          title: '积分商城上新',
          image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800&h=400&fit=crop',
          link: '/points-mall',
          description: '最新商品已上架，快来兑换吧',
          isActive: true,
          sortOrder: 2,
          createdAt: new Date(Date.now() - 86400000).toISOString()
        }
      ];

      // 模拟公告数据
      const mockAnnouncements: Announcement[] = [
        {
          id: '1',
          title: '系统维护通知',
          content: '系统将于今晚23:00-01:00进行维护升级，期间可能影响正常使用',
          type: 'maintenance',
          isActive: true,
          isTop: true,
          sortOrder: 1,
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          title: '春节活动开启',
          content: '春节期间参与活动可获得双倍积分，活动时间2月10日-2月17日',
          type: 'activity',
          isActive: true,
          isTop: false,
          sortOrder: 2,
          createdAt: new Date(Date.now() - 3600000).toISOString()
        }
      ];

      // 模拟快捷入口数据
      const mockQuickEntries: QuickEntry[] = [
        {
          id: '1',
          title: '晒单领积分',
          icon: '📸',
          link: '/share-order',
          description: '上传购买截图获得积分',
          isActive: true,
          sortOrder: 1,
          bgColor: 'bg-blue-500'
        },
        {
          id: '2',
          title: '国补上云',
          icon: '☁️',
          link: '/cloud-subsidy',
          description: '企业上云国家补贴',
          isActive: true,
          sortOrder: 2,
          bgColor: 'bg-green-500'
        },
        {
          id: '3',
          title: '积分商城',
          icon: '🛍️',
          link: '/points-mall',
          description: '积分兑换精美商品',
          isActive: true,
          sortOrder: 3,
          bgColor: 'bg-purple-500'
        },
        {
          id: '4',
          title: '补贴活动',
          icon: '🎁',
          link: '/subsidy-zone',
          description: '参与补贴活动获得奖励',
          isActive: true,
          sortOrder: 4,
          bgColor: 'bg-orange-500'
        }
      ];

      setBanners(mockBanners);
      setAnnouncements(mockAnnouncements);
      setQuickEntries(mockQuickEntries);
    } catch (error) {
      console.error("Failed to load homepage data:", error);
      toast({
        title: "加载失败",
        description: "无法加载首页内容，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 切换状态
  const toggleStatus = (type: 'banner' | 'announcement' | 'entry', id: string) => {
    if (type === 'banner') {
      setBanners(prev => prev.map(item => 
        item.id === id ? { ...item, isActive: !item.isActive } : item
      ));
    } else if (type === 'announcement') {
      setAnnouncements(prev => prev.map(item => 
        item.id === id ? { ...item, isActive: !item.isActive } : item
      ));
    } else {
      setQuickEntries(prev => prev.map(item => 
        item.id === id ? { ...item, isActive: !item.isActive } : item
      ));
    }
    
    toast({
      title: "状态更新成功",
      description: "内容状态已更新",
    });
  };

  // 调整排序
  const adjustOrder = (type: 'banner' | 'announcement' | 'entry', id: string, direction: 'up' | 'down') => {
    const updateOrder = (items: any[]) => {
      const index = items.findIndex(item => item.id === id);
      if (index === -1) return items;
      
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= items.length) return items;
      
      const newItems = [...items];
      [newItems[index], newItems[newIndex]] = [newItems[newIndex], newItems[index]];
      
      // 更新排序号
      return newItems.map((item, idx) => ({ ...item, sortOrder: idx + 1 }));
    };

    if (type === 'banner') {
      setBanners(prev => updateOrder(prev));
    } else if (type === 'announcement') {
      setAnnouncements(prev => updateOrder(prev));
    } else {
      setQuickEntries(prev => updateOrder(prev));
    }
    
    toast({
      title: "排序更新成功",
      description: "内容排序已调整",
    });
  };

  // 删除项目
  const deleteItem = (type: 'banner' | 'announcement' | 'entry', id: string) => {
    if (type === 'banner') {
      setBanners(prev => prev.filter(item => item.id !== id));
    } else if (type === 'announcement') {
      setAnnouncements(prev => prev.filter(item => item.id !== id));
    } else {
      setQuickEntries(prev => prev.filter(item => item.id !== id));
    }
    
    toast({
      title: "删除成功",
      description: "内容已删除",
    });
  };

  // 渲染轮播图管理
  const renderBannerManagement = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">轮播图管理</h3>
          <p className="text-sm text-slate-600">管理首页轮播图内容</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          添加轮播图
        </Button>
      </div>

      <div className="grid gap-4">
        {banners.map((banner, index) => (
          <Card key={banner.id} className={`${banner.isActive ? 'border-green-200' : 'border-slate-200'}`}>
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <img 
                  src={banner.image} 
                  alt={banner.title}
                  className="w-32 h-20 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-medium">{banner.title}</h4>
                    <Badge variant={banner.isActive ? 'default' : 'secondary'}>
                      {banner.isActive ? '已启用' : '已禁用'}
                    </Badge>
                    <span className="text-xs text-slate-500">排序: {banner.sortOrder}</span>
                  </div>
                  <p className="text-sm text-slate-600 mb-2">{banner.description}</p>
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span>链接: {banner.link}</span>
                    {banner.startDate && <span>开始: {banner.startDate}</span>}
                    {banner.endDate && <span>结束: {banner.endDate}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" onClick={() => adjustOrder('banner', banner.id, 'up')} disabled={index === 0}>
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => adjustOrder('banner', banner.id, 'down')} disabled={index === banners.length - 1}>
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => toggleStatus('banner', banner.id)}>
                    {banner.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-red-600" onClick={() => deleteItem('banner', banner.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  // 渲染公告管理
  const renderAnnouncementManagement = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">公告管理</h3>
          <p className="text-sm text-slate-600">管理系统公告和活动通知</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          发布公告
        </Button>
      </div>

      <div className="grid gap-4">
        {announcements.map((announcement, index) => (
          <Card key={announcement.id} className={`${announcement.isActive ? 'border-green-200' : 'border-slate-200'}`}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-medium">{announcement.title}</h4>
                    <Badge variant={
                      announcement.type === 'system' ? 'default' :
                      announcement.type === 'activity' ? 'secondary' : 'destructive'
                    }>
                      {announcement.type === 'system' ? '系统' :
                       announcement.type === 'activity' ? '活动' : '维护'}
                    </Badge>
                    {announcement.isTop && (
                      <Badge variant="outline" className="text-red-600 border-red-200">置顶</Badge>
                    )}
                    <Badge variant={announcement.isActive ? 'default' : 'secondary'}>
                      {announcement.isActive ? '已发布' : '已下线'}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-600 mb-2">{announcement.content}</p>
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span>发布时间: {new Date(announcement.createdAt).toLocaleString()}</span>
                    <span>排序: {announcement.sortOrder}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" onClick={() => adjustOrder('announcement', announcement.id, 'up')} disabled={index === 0}>
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => adjustOrder('announcement', announcement.id, 'down')} disabled={index === announcements.length - 1}>
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => toggleStatus('announcement', announcement.id)}>
                    {announcement.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-red-600" onClick={() => deleteItem('announcement', announcement.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  // 渲染快捷入口管理
  const renderQuickEntryManagement = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">快捷入口管理</h3>
          <p className="text-sm text-slate-600">管理首页功能入口</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          添加入口
        </Button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quickEntries.map((entry, index) => (
          <Card key={entry.id} className={`${entry.isActive ? 'border-green-200' : 'border-slate-200'}`}>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className={`w-12 h-12 rounded-lg ${entry.bgColor} flex items-center justify-center text-white text-xl`}>
                  {entry.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium">{entry.title}</h4>
                    <Badge variant={entry.isActive ? 'default' : 'secondary'} className="text-xs">
                      {entry.isActive ? '启用' : '禁用'}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-600 mb-2">{entry.description}</p>
                  <p className="text-xs text-slate-500">链接: {entry.link}</p>
                </div>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t">
                <span className="text-xs text-slate-500">排序: {entry.sortOrder}</span>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" onClick={() => adjustOrder('entry', entry.id, 'up')} disabled={index === 0}>
                    <ArrowUp className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => adjustOrder('entry', entry.id, 'down')} disabled={index === quickEntries.length - 1}>
                    <ArrowDown className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => toggleStatus('entry', entry.id)}>
                    {entry.isActive ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-red-600" onClick={() => deleteItem('entry', entry.id)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  useEffect(() => {
    loadHomepageData();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载首页内容中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 统计概览 */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">轮播图</p>
                <p className="text-3xl font-bold text-blue-700">{banners.length}</p>
                <p className="text-xs text-slate-500 mt-1">已启用: {banners.filter(b => b.isActive).length}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <ImageIcon className="h-8 w-8 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">公告</p>
                <p className="text-3xl font-bold text-green-700">{announcements.length}</p>
                <p className="text-xs text-slate-500 mt-1">已发布: {announcements.filter(a => a.isActive).length}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <Megaphone className="h-8 w-8 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">快捷入口</p>
                <p className="text-3xl font-bold text-purple-700">{quickEntries.length}</p>
                <p className="text-xs text-slate-500 mt-1">已启用: {quickEntries.filter(e => e.isActive).length}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Grid3X3 className="h-8 w-8 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 标签页导航 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Home className="h-5 w-5" />
            首页内容管理
          </CardTitle>
          <CardDescription>管理首页轮播图、公告和快捷入口</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex border-b border-slate-200 mb-6">
            <button
              onClick={() => setActiveTab('banners')}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'banners'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              轮播图管理
            </button>
            <button
              onClick={() => setActiveTab('announcements')}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'announcements'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              公告管理
            </button>
            <button
              onClick={() => setActiveTab('entries')}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'entries'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              快捷入口
            </button>
          </div>

          {activeTab === 'banners' && renderBannerManagement()}
          {activeTab === 'announcements' && renderAnnouncementManagement()}
          {activeTab === 'entries' && renderQuickEntryManagement()}
        </CardContent>
      </Card>
    </div>
  );
}
