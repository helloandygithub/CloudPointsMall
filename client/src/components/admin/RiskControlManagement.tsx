import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Shield,
  AlertTriangle,
  Ban,
  Eye,
  TrendingUp,
  Users,
  Activity,
  Search,
  Download,
  Plus,
  Edit,
  Trash2
} from "lucide-react";

interface RiskData {
  antiCheat: {
    totalChecks: number;
    suspiciousActivities: number;
    blockedAttempts: number;
    riskScore: number;
  };
  blacklist: {
    totalBlacklisted: number;
    userBlacklist: number;
    deviceBlacklist: number;
    ipBlacklist: number;
  };
  monitoring: {
    activeAlerts: number;
    resolvedAlerts: number;
    criticalAlerts: number;
    monitoringRules: number;
  };
  riskAssessment: {
    highRiskUsers: number;
    mediumRiskUsers: number;
    lowRiskUsers: number;
    riskTrend: number;
  };
}

interface BlacklistItem {
  id: string;
  type: 'user' | 'device' | 'ip';
  value: string;
  reason: string;
  riskLevel: 'low' | 'medium' | 'high';
  createdBy: string;
  createdAt: string;
  expiresAt?: string;
  status: 'active' | 'expired' | 'removed';
}

interface RiskAlert {
  id: string;
  type: 'suspicious_login' | 'abnormal_points' | 'fake_order' | 'account_sharing';
  title: string;
  description: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  userId?: string;
  userInfo?: {
    nickname: string;
    mobile: string;
  };
  status: 'pending' | 'investigating' | 'resolved' | 'false_positive';
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

export function RiskControlManagement() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'anticheat' | 'blacklist' | 'monitoring' | 'assessment'>('overview');
  const [loading, setLoading] = useState(true);
  const [riskData, setRiskData] = useState<RiskData>({
    antiCheat: {
      totalChecks: 125680,
      suspiciousActivities: 342,
      blockedAttempts: 89,
      riskScore: 7.2
    },
    blacklist: {
      totalBlacklisted: 156,
      userBlacklist: 89,
      deviceBlacklist: 45,
      ipBlacklist: 22
    },
    monitoring: {
      activeAlerts: 12,
      resolvedAlerts: 234,
      criticalAlerts: 3,
      monitoringRules: 25
    },
    riskAssessment: {
      highRiskUsers: 23,
      mediumRiskUsers: 156,
      lowRiskUsers: 15241,
      riskTrend: -2.3
    }
  });

  const [blacklistItems, setBlacklistItems] = useState<BlacklistItem[]>([
    {
      id: '1',
      type: 'user',
      value: 'user_12345',
      reason: '恶意刷积分',
      riskLevel: 'high',
      createdBy: '风控系统',
      createdAt: new Date().toISOString(),
      status: 'active'
    },
    {
      id: '2',
      type: 'ip',
      value: '192.168.1.100',
      reason: '异常登录尝试',
      riskLevel: 'medium',
      createdBy: '管理员',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      expiresAt: new Date(Date.now() + 86400000 * 7).toISOString(),
      status: 'active'
    },
    {
      id: '3',
      type: 'device',
      value: 'device_abc123',
      reason: '设备指纹异常',
      riskLevel: 'low',
      createdBy: '风控系统',
      createdAt: new Date(Date.now() - 172800000).toISOString(),
      status: 'active'
    }
  ]);

  const [riskAlerts, setRiskAlerts] = useState<RiskAlert[]>([
    {
      id: '1',
      type: 'suspicious_login',
      title: '异常登录检测',
      description: '用户在短时间内从多个地区登录',
      riskLevel: 'high',
      userId: 'user_12345',
      userInfo: {
        nickname: '张三',
        mobile: '138****1234'
      },
      status: 'pending',
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      type: 'abnormal_points',
      title: '积分异常获取',
      description: '用户积分获取速度异常，疑似作弊',
      riskLevel: 'critical',
      userId: 'user_67890',
      userInfo: {
        nickname: '李四',
        mobile: '139****5678'
      },
      status: 'investigating',
      createdAt: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: '3',
      type: 'fake_order',
      title: '虚假订单检测',
      description: '检测到疑似虚假订单，用于刷积分',
      riskLevel: 'medium',
      userId: 'user_11111',
      userInfo: {
        nickname: '王五',
        mobile: '150****9012'
      },
      status: 'resolved',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      resolvedAt: new Date(Date.now() - 3600000).toISOString(),
      resolvedBy: '风控专员'
    }
  ]);

  // 加载风险数据
  const loadRiskData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      // 这里会调用真实的API获取风险数据
    } catch (error) {
      console.error("Failed to load risk data:", error);
      toast({
        title: "加载失败",
        description: "无法加载风险数据，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 处理风险警报
  const handleAlert = (alertId: string, action: 'investigate' | 'resolve' | 'false_positive') => {
    setRiskAlerts(prev => prev.map(alert => 
      alert.id === alertId 
        ? { 
            ...alert, 
            status: action === 'investigate' ? 'investigating' : 
                   action === 'resolve' ? 'resolved' : 'false_positive',
            resolvedAt: action !== 'investigate' ? new Date().toISOString() : undefined,
            resolvedBy: action !== 'investigate' ? '当前用户' : undefined
          }
        : alert
    ));

    const actionText = {
      investigate: '开始调查',
      resolve: '标记解决',
      false_positive: '标记误报'
    };

    toast({
      title: "操作成功",
      description: `警报已${actionText[action]}`,
    });
  };

  // 黑名单操作
  const handleBlacklist = (itemId: string, action: 'remove' | 'extend') => {
    setBlacklistItems(prev => prev.map(item => 
      item.id === itemId 
        ? { 
            ...item, 
            status: action === 'remove' ? 'removed' : 'active',
            expiresAt: action === 'extend' ? new Date(Date.now() + 86400000 * 30).toISOString() : item.expiresAt
          }
        : item
    ));

    toast({
      title: "操作成功",
      description: `黑名单项已${action === 'remove' ? '移除' : '延期'}`,
    });
  };

  // 获取风险等级标签
  const getRiskBadge = (level: string) => {
    const riskConfig = {
      low: { variant: 'outline' as const, label: '低风险', color: 'text-green-600' },
      medium: { variant: 'secondary' as const, label: '中风险', color: 'text-yellow-600' },
      high: { variant: 'destructive' as const, label: '高风险', color: 'text-red-600' },
      critical: { variant: 'destructive' as const, label: '严重', color: 'text-red-700' }
    };
    const config = riskConfig[level as keyof typeof riskConfig];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  // 渲染风险概览
  const renderOverview = () => (
    <div className="space-y-6">
      {/* 风险指标 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">风险检查</p>
                <p className="text-3xl font-bold text-blue-700">{riskData.antiCheat.totalChecks.toLocaleString()}</p>
                <p className="text-xs text-slate-500 mt-1">累计检查次数</p>
              </div>
              <Shield className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 font-medium">可疑活动</p>
                <p className="text-3xl font-bold text-red-700">{riskData.antiCheat.suspiciousActivities}</p>
                <p className="text-xs text-slate-500 mt-1">待处理风险</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium">黑名单</p>
                <p className="text-3xl font-bold text-orange-700">{riskData.blacklist.totalBlacklisted}</p>
                <p className="text-xs text-slate-500 mt-1">已拉黑项目</p>
              </div>
              <Ban className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">风险评分</p>
                <p className="text-3xl font-bold text-purple-700">{riskData.antiCheat.riskScore}</p>
                <p className="text-xs text-slate-500 mt-1">平台风险指数</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 风险趋势和分布 */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">风险用户分布</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">高风险用户</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-slate-200 rounded-full">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  </div>
                  <span className="text-sm font-medium">{riskData.riskAssessment.highRiskUsers}</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">中风险用户</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-slate-200 rounded-full">
                    <div className="w-4 h-2 bg-yellow-500 rounded-full"></div>
                  </div>
                  <span className="text-sm font-medium">{riskData.riskAssessment.mediumRiskUsers}</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">低风险用户</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-slate-200 rounded-full">
                    <div className="w-full h-2 bg-green-500 rounded-full"></div>
                  </div>
                  <span className="text-sm font-medium">{riskData.riskAssessment.lowRiskUsers}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">最新风险警报</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {riskAlerts.slice(0, 3).map((alert) => (
                <div key={alert.id} className="flex items-start gap-3 p-3 border rounded-lg">
                  <AlertTriangle className={`h-4 w-4 mt-0.5 ${
                    alert.riskLevel === 'critical' ? 'text-red-600' :
                    alert.riskLevel === 'high' ? 'text-red-500' :
                    alert.riskLevel === 'medium' ? 'text-yellow-500' : 'text-green-500'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{alert.title}</p>
                    <p className="text-xs text-slate-600 truncate">{alert.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      {getRiskBadge(alert.riskLevel)}
                      <span className="text-xs text-slate-500">
                        {new Date(alert.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // 渲染黑名单管理
  const renderBlacklistManagement = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">黑名单管理</h3>
          <p className="text-sm text-slate-600">管理用户、设备和IP黑名单</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          添加黑名单
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-left p-3 font-medium text-slate-600">类型</th>
              <th className="text-left p-3 font-medium text-slate-600">值</th>
              <th className="text-left p-3 font-medium text-slate-600">原因</th>
              <th className="text-left p-3 font-medium text-slate-600">风险等级</th>
              <th className="text-left p-3 font-medium text-slate-600">创建者</th>
              <th className="text-left p-3 font-medium text-slate-600">创建时间</th>
              <th className="text-left p-3 font-medium text-slate-600">状态</th>
              <th className="text-left p-3 font-medium text-slate-600">操作</th>
            </tr>
          </thead>
          <tbody>
            {blacklistItems.map((item) => (
              <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="p-3">
                  <Badge variant="outline">
                    {item.type === 'user' ? '用户' : item.type === 'device' ? '设备' : 'IP'}
                  </Badge>
                </td>
                <td className="p-3">
                  <span className="font-mono text-sm">{item.value}</span>
                </td>
                <td className="p-3">
                  <span className="text-sm">{item.reason}</span>
                </td>
                <td className="p-3">
                  {getRiskBadge(item.riskLevel)}
                </td>
                <td className="p-3">
                  <span className="text-sm">{item.createdBy}</span>
                </td>
                <td className="p-3">
                  <span className="text-sm">{new Date(item.createdAt).toLocaleDateString()}</span>
                </td>
                <td className="p-3">
                  <Badge variant={item.status === 'active' ? 'default' : 'secondary'}>
                    {item.status === 'active' ? '生效中' : 
                     item.status === 'expired' ? '已过期' : '已移除'}
                  </Badge>
                </td>
                <td className="p-3">
                  {item.status === 'active' && (
                    <div className="flex items-center gap-1">
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => handleBlacklist(item.id, 'extend')}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        className="text-red-600"
                        onClick={() => handleBlacklist(item.id, 'remove')}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // 渲染风险监控
  const renderRiskMonitoring = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">风险监控</h3>
          <p className="text-sm text-slate-600">实时监控和处理风险警报</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            导出报告
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {riskAlerts.map((alert) => (
          <Card key={alert.id} className={`border-l-4 ${
            alert.riskLevel === 'critical' ? 'border-l-red-600' :
            alert.riskLevel === 'high' ? 'border-l-red-500' :
            alert.riskLevel === 'medium' ? 'border-l-yellow-500' : 'border-l-green-500'
          }`}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-medium">{alert.title}</h4>
                    {getRiskBadge(alert.riskLevel)}
                    <Badge variant={
                      alert.status === 'pending' ? 'secondary' :
                      alert.status === 'investigating' ? 'default' :
                      alert.status === 'resolved' ? 'outline' : 'destructive'
                    }>
                      {alert.status === 'pending' ? '待处理' :
                       alert.status === 'investigating' ? '调查中' :
                       alert.status === 'resolved' ? '已解决' : '误报'}
                    </Badge>
                  </div>
                  <p className="text-slate-600 mb-3">{alert.description}</p>
                  
                  {alert.userInfo && (
                    <div className="flex items-center gap-4 text-sm text-slate-500 mb-3">
                      <span>用户: {alert.userInfo.nickname}</span>
                      <span>手机: {alert.userInfo.mobile}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span>创建时间: {new Date(alert.createdAt).toLocaleString()}</span>
                    {alert.resolvedAt && (
                      <span>解决时间: {new Date(alert.resolvedAt).toLocaleString()}</span>
                    )}
                    {alert.resolvedBy && (
                      <span>处理人: {alert.resolvedBy}</span>
                    )}
                  </div>
                </div>
                
                {alert.status === 'pending' && (
                  <div className="flex items-center gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleAlert(alert.id, 'investigate')}
                    >
                      调查
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleAlert(alert.id, 'resolve')}
                    >
                      解决
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="text-slate-600"
                      onClick={() => handleAlert(alert.id, 'false_positive')}
                    >
                      误报
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  useEffect(() => {
    loadRiskData();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载风险数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 标签页导航 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            风险控制系统
          </CardTitle>
          <CardDescription>管理反作弊、黑名单、异常监控和风险评估</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex border-b border-slate-200 mb-6">
            {[
              { key: 'overview', label: '风险概览', icon: Shield },
              { key: 'anticheat', label: '反作弊', icon: Activity },
              { key: 'blacklist', label: '黑名单', icon: Ban },
              { key: 'monitoring', label: '风险监控', icon: Eye },
              { key: 'assessment', label: '风险评估', icon: TrendingUp }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as any)}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'anticheat' && (
            <div className="text-center py-12">
              <Activity className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-500">反作弊系统功能开发中...</p>
            </div>
          )}
          {activeTab === 'blacklist' && renderBlacklistManagement()}
          {activeTab === 'monitoring' && renderRiskMonitoring()}
          {activeTab === 'assessment' && (
            <div className="text-center py-12">
              <TrendingUp className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-500">风险评估功能开发中...</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
