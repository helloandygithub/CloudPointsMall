import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Shield,
  Users,
  Key,
  Plus,
  Edit,
  Trash2,
  Eye,
  Settings,
  Check,
  X
} from "lucide-react";

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  userCount: number;
  isSystem: boolean;
  createdAt: string;
  updatedAt?: string;
}

interface Admin {
  id: string;
  username: string;
  email: string;
  nickname: string;
  roleId: string;
  roleName: string;
  status: 'active' | 'inactive';
  lastLoginAt?: string;
  createdAt: string;
}

interface Permission {
  id: string;
  name: string;
  description: string;
  category: string;
}

export function RolePermissionManagement() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'roles' | 'admins' | 'permissions'>('roles');
  const [roles, setRoles] = useState<Role[]>([]);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);

  // 权限定义
  const permissionCategories = {
    '用户管理': ['user_view', 'user_edit', 'user_delete', 'user_ban'],
    '订单管理': ['order_view', 'order_audit', 'order_export', 'order_delete'],
    '商品管理': ['product_view', 'product_edit', 'product_delete', 'product_stock'],
    '活动管理': ['activity_view', 'activity_edit', 'activity_delete', 'activity_audit'],
    '客服管理': ['service_view', 'service_chat', 'service_ticket', 'service_export'],
    '系统管理': ['system_config', 'system_role', 'system_log', 'system_backup'],
    '财务管理': ['finance_view', 'finance_report', 'finance_export', 'finance_audit']
  };

  // 加载数据
  const loadData = async () => {
    try {
      // 模拟角色数据
      const mockRoles: Role[] = [
        {
          id: '1',
          name: '超级管理员',
          description: '拥有系统所有权限',
          permissions: Object.values(permissionCategories).flat(),
          userCount: 2,
          isSystem: true,
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          name: '运营人员',
          description: '负责日常运营管理',
          permissions: ['user_view', 'order_view', 'order_audit', 'product_view', 'activity_view', 'activity_edit', 'service_view', 'service_chat'],
          userCount: 5,
          isSystem: false,
          createdAt: new Date(Date.now() - 86400000).toISOString()
        },
        {
          id: '3',
          name: '客服人员',
          description: '负责客户服务支持',
          permissions: ['user_view', 'order_view', 'service_view', 'service_chat', 'service_ticket'],
          userCount: 8,
          isSystem: false,
          createdAt: new Date(Date.now() - 172800000).toISOString()
        }
      ];

      // 模拟管理员数据
      const mockAdmins: Admin[] = [
        {
          id: '1',
          username: 'admin',
          email: 'admin@cloudpointsmall.com',
          nickname: '系统管理员',
          roleId: '1',
          roleName: '超级管理员',
          status: 'active',
          lastLoginAt: new Date().toISOString(),
          createdAt: new Date(Date.now() - 86400000 * 30).toISOString()
        },
        {
          id: '2',
          username: 'operator1',
          email: 'operator1@cloudpointsmall.com',
          nickname: '运营小王',
          roleId: '2',
          roleName: '运营人员',
          status: 'active',
          lastLoginAt: new Date(Date.now() - 3600000).toISOString(),
          createdAt: new Date(Date.now() - 86400000 * 15).toISOString()
        },
        {
          id: '3',
          username: 'service1',
          email: 'service1@cloudpointsmall.com',
          nickname: '客服小李',
          roleId: '3',
          roleName: '客服人员',
          status: 'active',
          lastLoginAt: new Date(Date.now() - 7200000).toISOString(),
          createdAt: new Date(Date.now() - 86400000 * 10).toISOString()
        }
      ];

      // 模拟权限数据
      const mockPermissions: Permission[] = [];
      Object.entries(permissionCategories).forEach(([category, perms]) => {
        perms.forEach(perm => {
          mockPermissions.push({
            id: perm,
            name: perm,
            description: `${category} - ${perm}`,
            category
          });
        });
      });

      setRoles(mockRoles);
      setAdmins(mockAdmins);
      setPermissions(mockPermissions);
    } catch (error) {
      console.error("Failed to load data:", error);
      toast({
        title: "加载失败",
        description: "无法加载权限数据，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 角色操作
  const handleRoleAction = (roleId: string, action: 'edit' | 'delete') => {
    const role = roles.find(r => r.id === roleId);
    if (!role) return;

    if (action === 'delete') {
      if (role.isSystem) {
        toast({
          title: "操作失败",
          description: "系统角色不能删除",
          variant: "destructive",
        });
        return;
      }
      
      setRoles(prev => prev.filter(r => r.id !== roleId));
      toast({
        title: "删除成功",
        description: "角色已删除",
      });
    }
  };

  // 管理员操作
  const handleAdminAction = (adminId: string, action: 'activate' | 'deactivate' | 'delete') => {
    if (action === 'delete') {
      setAdmins(prev => prev.filter(a => a.id !== adminId));
    } else {
      setAdmins(prev => prev.map(admin => 
        admin.id === adminId 
          ? { ...admin, status: action === 'activate' ? 'active' : 'inactive' }
          : admin
      ));
    }
    
    const actionText = {
      activate: '激活',
      deactivate: '禁用',
      delete: '删除'
    };
    
    toast({
      title: "操作成功",
      description: `管理员${actionText[action]}成功`,
    });
  };

  // 渲染角色管理
  const renderRoleManagement = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">角色管理</h3>
          <p className="text-sm text-slate-600">管理系统角色和权限配置</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          创建角色
        </Button>
      </div>

      <div className="grid gap-4">
        {roles.map((role) => (
          <Card key={role.id} className="border-l-4 border-l-blue-500">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h4 className="font-medium text-lg">{role.name}</h4>
                    {role.isSystem && (
                      <Badge variant="outline" className="text-blue-600 border-blue-200">
                        系统角色
                      </Badge>
                    )}
                    <Badge variant="secondary">
                      {role.userCount} 个用户
                    </Badge>
                  </div>
                  <p className="text-slate-600 mb-4">{role.description}</p>
                  
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm font-medium text-slate-700">权限列表:</span>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {Object.entries(permissionCategories).map(([category, perms]) => {
                          const hasPerms = perms.filter(p => role.permissions.includes(p));
                          if (hasPerms.length === 0) return null;
                          
                          return (
                            <Badge key={category} variant="outline" className="text-xs">
                              {category} ({hasPerms.length}/{perms.length})
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                    
                    <div className="text-xs text-slate-500">
                      创建时间: {new Date(role.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" className="gap-1">
                    <Eye className="h-4 w-4" />
                    查看
                  </Button>
                  <Button size="sm" variant="outline" className="gap-1">
                    <Edit className="h-4 w-4" />
                    编辑
                  </Button>
                  {!role.isSystem && (
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="gap-1 text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => handleRoleAction(role.id, 'delete')}
                    >
                      <Trash2 className="h-4 w-4" />
                      删除
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  // 渲染管理员管理
  const renderAdminManagement = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">管理员管理</h3>
          <p className="text-sm text-slate-600">管理系统管理员账户</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          添加管理员
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-left p-3 font-medium text-slate-600">用户信息</th>
              <th className="text-left p-3 font-medium text-slate-600">角色</th>
              <th className="text-left p-3 font-medium text-slate-600">状态</th>
              <th className="text-left p-3 font-medium text-slate-600">最后登录</th>
              <th className="text-left p-3 font-medium text-slate-600">创建时间</th>
              <th className="text-left p-3 font-medium text-slate-600">操作</th>
            </tr>
          </thead>
          <tbody>
            {admins.map((admin) => (
              <tr key={admin.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="p-3">
                  <div>
                    <p className="font-medium">{admin.nickname}</p>
                    <p className="text-sm text-slate-600">{admin.username}</p>
                    <p className="text-xs text-slate-500">{admin.email}</p>
                  </div>
                </td>
                <td className="p-3">
                  <Badge variant="outline">{admin.roleName}</Badge>
                </td>
                <td className="p-3">
                  <Badge variant={admin.status === 'active' ? 'default' : 'secondary'}>
                    {admin.status === 'active' ? '正常' : '禁用'}
                  </Badge>
                </td>
                <td className="p-3">
                  <div className="text-sm">
                    {admin.lastLoginAt ? (
                      <>
                        <p>{new Date(admin.lastLoginAt).toLocaleDateString()}</p>
                        <p className="text-xs text-slate-500">
                          {new Date(admin.lastLoginAt).toLocaleTimeString()}
                        </p>
                      </>
                    ) : (
                      <span className="text-slate-400">从未登录</span>
                    )}
                  </div>
                </td>
                <td className="p-3">
                  <div className="text-sm">
                    <p>{new Date(admin.createdAt).toLocaleDateString()}</p>
                  </div>
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-1">
                    <Button size="sm" variant="ghost">
                      <Edit className="h-4 w-4" />
                    </Button>
                    {admin.status === 'active' ? (
                      <Button 
                        size="sm" 
                        variant="ghost"
                        className="text-orange-600"
                        onClick={() => handleAdminAction(admin.id, 'deactivate')}
                      >
                        禁用
                      </Button>
                    ) : (
                      <Button 
                        size="sm" 
                        variant="ghost"
                        className="text-green-600"
                        onClick={() => handleAdminAction(admin.id, 'activate')}
                      >
                        激活
                      </Button>
                    )}
                    <Button 
                      size="sm" 
                      variant="ghost"
                      className="text-red-600"
                      onClick={() => handleAdminAction(admin.id, 'delete')}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // 渲染权限管理
  const renderPermissionManagement = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">权限管理</h3>
          <p className="text-sm text-slate-600">查看系统权限配置</p>
        </div>
      </div>

      <div className="space-y-4">
        {Object.entries(permissionCategories).map(([category, perms]) => (
          <Card key={category}>
            <CardHeader>
              <CardTitle className="text-base">{category}</CardTitle>
              <CardDescription>共 {perms.length} 个权限</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                {perms.map((perm) => (
                  <div key={perm} className="flex items-center gap-2 p-2 border rounded">
                    <Key className="h-4 w-4 text-slate-500" />
                    <span className="text-sm">{perm}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载权限数据中...</p>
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
                <p className="text-sm text-blue-600 font-medium">角色数量</p>
                <p className="text-3xl font-bold text-blue-700">{roles.length}</p>
                <p className="text-xs text-slate-500 mt-1">系统角色: {roles.filter(r => r.isSystem).length}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Shield className="h-8 w-8 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">管理员</p>
                <p className="text-3xl font-bold text-green-700">{admins.length}</p>
                <p className="text-xs text-slate-500 mt-1">活跃: {admins.filter(a => a.status === 'active').length}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <Users className="h-8 w-8 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">权限数量</p>
                <p className="text-3xl font-bold text-purple-700">{permissions.length}</p>
                <p className="text-xs text-slate-500 mt-1">分类: {Object.keys(permissionCategories).length}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Key className="h-8 w-8 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 标签页导航 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            角色权限管理
          </CardTitle>
          <CardDescription>管理系统角色、权限和管理员账户</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex border-b border-slate-200 mb-6">
            <button
              onClick={() => setActiveTab('roles')}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'roles'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              角色管理
            </button>
            <button
              onClick={() => setActiveTab('admins')}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'admins'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              管理员管理
            </button>
            <button
              onClick={() => setActiveTab('permissions')}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'permissions'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              权限管理
            </button>
          </div>

          {activeTab === 'roles' && renderRoleManagement()}
          {activeTab === 'admins' && renderAdminManagement()}
          {activeTab === 'permissions' && renderPermissionManagement()}
        </CardContent>
      </Card>
    </div>
  );
}
