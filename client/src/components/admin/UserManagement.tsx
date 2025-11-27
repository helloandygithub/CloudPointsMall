import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Users,
  Search,
  Filter,
  Download,
  Plus,
  Edit,
  Ban,
  CheckCircle,
  XCircle,
  Eye,
  Coins,
  Calendar,
  Phone,
  Mail,
  MapPin
} from "lucide-react";

interface User {
  id: string;
  nickname: string;
  mobile: string;
  email: string;
  avatar: string;
  pointBalance: number;
  status: 'active' | 'banned' | 'pending';
  isVerified: boolean;
  registerTime: string;
  lastLoginTime: string;
  totalOrders: number;
  totalPoints: number;
  region: string;
  source: string;
}

export function UserManagement() {
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showUserDetail, setShowUserDetail] = useState(false);

  // 加载用户数据
  const loadUsers = async () => {
    try {
      // 模拟用户数据 - 基于你现有的数据结构
      const mockUsers: User[] = [
        {
          id: 'aef9d4cd-02a1-4343-b8e7-ec5a79b1f918',
          nickname: '张三',
          mobile: '138****1234',
          email: 'zhang***@example.com',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
          pointBalance: 2580,
          status: 'active',
          isVerified: true,
          registerTime: '2024-01-15T10:30:00Z',
          lastLoginTime: '2024-11-25T08:15:00Z',
          totalOrders: 12,
          totalPoints: 5600,
          region: '北京市',
          source: '微信小程序'
        },
        {
          id: 'bef9d4cd-02a1-4343-b8e7-ec5a79b1f919',
          nickname: '李四',
          mobile: '139****5678',
          email: 'li***@example.com',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
          pointBalance: 1250,
          status: 'active',
          isVerified: false,
          registerTime: '2024-02-20T14:20:00Z',
          lastLoginTime: '2024-11-24T19:45:00Z',
          totalOrders: 8,
          totalPoints: 3200,
          region: '上海市',
          source: 'H5页面'
        },
        {
          id: 'cef9d4cd-02a1-4343-b8e7-ec5a79b1f920',
          nickname: '王五',
          mobile: '150****9012',
          email: 'wang***@example.com',
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
          pointBalance: 0,
          status: 'banned',
          isVerified: true,
          registerTime: '2024-03-10T09:15:00Z',
          lastLoginTime: '2024-11-20T16:30:00Z',
          totalOrders: 3,
          totalPoints: 800,
          region: '广州市',
          source: 'APP'
        },
        {
          id: 'def9d4cd-02a1-4343-b8e7-ec5a79b1f921',
          nickname: '赵六',
          mobile: '186****3456',
          email: 'zhao***@example.com',
          avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face',
          pointBalance: 3200,
          status: 'pending',
          isVerified: false,
          registerTime: '2024-11-24T16:45:00Z',
          lastLoginTime: '2024-11-25T07:20:00Z',
          totalOrders: 0,
          totalPoints: 0,
          region: '深圳市',
          source: '推荐注册'
        }
      ];
      setUsers(mockUsers);
    } catch (error) {
      console.error("Failed to load users:", error);
      toast({
        title: "加载失败",
        description: "无法加载用户数据，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 用户操作
  const handleUserAction = async (userId: string, action: 'ban' | 'unban' | 'verify' | 'delete') => {
    try {
      setUsers(prev => prev.map(user => {
        if (user.id === userId) {
          switch (action) {
            case 'ban':
              return { ...user, status: 'banned' as const };
            case 'unban':
              return { ...user, status: 'active' as const };
            case 'verify':
              return { ...user, isVerified: true };
            case 'delete':
              return user; // 实际应该从列表中移除
            default:
              return user;
          }
        }
        return user;
      }));

      const actionText = {
        ban: '封禁',
        unban: '解封',
        verify: '认证',
        delete: '删除'
      };

      toast({
        title: "操作成功",
        description: `用户${actionText[action]}操作已完成`,
      });
    } catch (error) {
      console.error("Failed to perform user action:", error);
      toast({
        title: "操作失败",
        description: "用户操作失败，请稍后重试",
        variant: "destructive",
      });
    }
  };

  // 筛选用户
  const filteredUsers = users.filter(user => {
    const matchesSearch = !searchTerm || 
      user.nickname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.mobile.includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || user.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  useEffect(() => {
    loadUsers();
  }, []);

  // 用户详情弹窗
  const renderUserDetail = () => {
    if (!selectedUser) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">用户详情</h3>
              <Button variant="ghost" onClick={() => setShowUserDetail(false)}>
                <XCircle className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-6">
              {/* 基本信息 */}
              <div className="flex items-start gap-4">
                <img 
                  src={selectedUser.avatar} 
                  alt={selectedUser.nickname}
                  className="w-16 h-16 rounded-full object-cover"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="text-xl font-medium">{selectedUser.nickname}</h4>
                    <Badge variant={selectedUser.status === 'active' ? 'default' : 
                                  selectedUser.status === 'banned' ? 'destructive' : 'secondary'}>
                      {selectedUser.status === 'active' ? '正常' : 
                       selectedUser.status === 'banned' ? '已封禁' : '待审核'}
                    </Badge>
                    {selectedUser.isVerified && (
                      <Badge variant="outline" className="text-green-600 border-green-200">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        已认证
                      </Badge>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-slate-500" />
                      <span>{selectedUser.mobile}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-slate-500" />
                      <span>{selectedUser.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-slate-500" />
                      <span>{selectedUser.region}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-slate-500" />
                      <span>来源: {selectedUser.source}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 数据统计 */}
              <div className="grid grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">{selectedUser.pointBalance}</div>
                    <div className="text-xs text-slate-500">当前积分</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">{selectedUser.totalPoints}</div>
                    <div className="text-xs text-slate-500">累计积分</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-purple-600">{selectedUser.totalOrders}</div>
                    <div className="text-xs text-slate-500">订单数量</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {Math.floor((Date.now() - new Date(selectedUser.registerTime).getTime()) / (1000 * 60 * 60 * 24))}
                    </div>
                    <div className="text-xs text-slate-500">注册天数</div>
                  </CardContent>
                </Card>
              </div>

              {/* 时间信息 */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-600">注册时间</label>
                  <p className="text-sm">{new Date(selectedUser.registerTime).toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">最后登录</label>
                  <p className="text-sm">{new Date(selectedUser.lastLoginTime).toLocaleString()}</p>
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-2 pt-4 border-t">
                {selectedUser.status === 'active' ? (
                  <Button 
                    variant="outline" 
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => handleUserAction(selectedUser.id, 'ban')}
                  >
                    <Ban className="h-4 w-4 mr-2" />
                    封禁用户
                  </Button>
                ) : selectedUser.status === 'banned' ? (
                  <Button 
                    variant="outline" 
                    className="text-green-600 border-green-200 hover:bg-green-50"
                    onClick={() => handleUserAction(selectedUser.id, 'unban')}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    解除封禁
                  </Button>
                ) : null}
                
                {!selectedUser.isVerified && (
                  <Button 
                    variant="outline"
                    onClick={() => handleUserAction(selectedUser.id, 'verify')}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    认证用户
                  </Button>
                )}
                
                <Button variant="outline">
                  <Edit className="h-4 w-4 mr-2" />
                  编辑信息
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载用户数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 用户统计 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">总用户数</p>
                <p className="text-3xl font-bold text-blue-700">{users.length}</p>
                <p className="text-xs text-slate-500 mt-1">平台注册用户</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Users className="h-8 w-8 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">活跃用户</p>
                <p className="text-3xl font-bold text-green-700">
                  {users.filter(u => u.status === 'active').length}
                </p>
                <p className="text-xs text-slate-500 mt-1">正常状态用户</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-amber-600 font-medium">认证用户</p>
                <p className="text-3xl font-bold text-amber-700">
                  {users.filter(u => u.isVerified).length}
                </p>
                <p className="text-xs text-slate-500 mt-1">已完成实名认证</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-full">
                <CheckCircle className="h-8 w-8 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 font-medium">异常用户</p>
                <p className="text-3xl font-bold text-red-700">
                  {users.filter(u => u.status === 'banned' || u.status === 'pending').length}
                </p>
                <p className="text-xs text-slate-500 mt-1">封禁或待审核</p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <Ban className="h-8 w-8 text-red-500" />
              </div>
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
                添加用户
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
                  placeholder="搜索用户..." 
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
                <option value="active">正常</option>
                <option value="banned">已封禁</option>
                <option value="pending">待审核</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 用户列表 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            用户列表
          </CardTitle>
          <CardDescription>管理平台所有注册用户</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredUsers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-500 mb-2">暂无用户数据</p>
              <p className="text-sm text-slate-400">没有找到符合条件的用户</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left p-3 font-medium text-slate-600">用户信息</th>
                    <th className="text-left p-3 font-medium text-slate-600">联系方式</th>
                    <th className="text-left p-3 font-medium text-slate-600">积分</th>
                    <th className="text-left p-3 font-medium text-slate-600">状态</th>
                    <th className="text-left p-3 font-medium text-slate-600">注册时间</th>
                    <th className="text-left p-3 font-medium text-slate-600">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <img 
                            src={user.avatar} 
                            alt={user.nickname}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div>
                            <p className="font-medium text-slate-900">{user.nickname}</p>
                            <p className="text-xs text-slate-500">ID: {user.id.slice(0, 8)}...</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="text-sm">
                          <p className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {user.mobile}
                          </p>
                          <p className="flex items-center gap-1 text-slate-500">
                            <Mail className="h-3 w-3" />
                            {user.email}
                          </p>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1">
                          <Coins className="h-4 w-4 text-amber-500" />
                          <span className="font-medium text-amber-600">{user.pointBalance}</span>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <Badge variant={user.status === 'active' ? 'default' : 
                                        user.status === 'banned' ? 'destructive' : 'secondary'}>
                            {user.status === 'active' ? '正常' : 
                             user.status === 'banned' ? '已封禁' : '待审核'}
                          </Badge>
                          {user.isVerified && (
                            <Badge variant="outline" className="text-green-600 border-green-200">
                              已认证
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="text-sm">
                          <p>{new Date(user.registerTime).toLocaleDateString()}</p>
                          <p className="text-slate-500">{user.source}</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1">
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => {
                              setSelectedUser(user);
                              setShowUserDetail(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost">
                            <Edit className="h-4 w-4" />
                          </Button>
                          {user.status === 'active' ? (
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleUserAction(user.id, 'ban')}
                            >
                              <Ban className="h-4 w-4" />
                            </Button>
                          ) : user.status === 'banned' ? (
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-green-600 hover:text-green-700"
                              onClick={() => handleUserAction(user.id, 'unban')}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 用户详情弹窗 */}
      {showUserDetail && renderUserDetail()}
    </div>
  );
}
