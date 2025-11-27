import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Monitor,
  Server,
  Database,
  AlertTriangle,
  CheckCircle,
  Activity,
  Cpu,
  HardDrive,
  Wifi
} from "lucide-react";

interface SystemMetrics {
  cpu: {
    usage: number;
    cores: number;
    temperature: number;
  };
  memory: {
    used: number;
    total: number;
    usage: number;
  };
  disk: {
    used: number;
    total: number;
    usage: number;
  };
  network: {
    inbound: number;
    outbound: number;
  };
}

interface Alert {
  id: string;
  type: 'cpu' | 'memory' | 'disk' | 'network' | 'database' | 'application';
  level: 'info' | 'warning' | 'error' | 'critical';
  title: string;
  message: string;
  status: 'active' | 'resolved';
  createdAt: string;
  resolvedAt?: string;
}

export function SystemMonitoringManagement() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<SystemMetrics>({
    cpu: { usage: 45.2, cores: 8, temperature: 65 },
    memory: { used: 12.5, total: 32, usage: 39.1 },
    disk: { used: 256, total: 1024, usage: 25.0 },
    network: { inbound: 125.6, outbound: 89.3 }
  });

  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: '1',
      type: 'memory',
      level: 'warning',
      title: '内存使用率偏高',
      message: '系统内存使用率达到85%，建议检查内存泄漏',
      status: 'active',
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      type: 'disk',
      level: 'info',
      title: '磁盘空间充足',
      message: '磁盘使用率正常，剩余空间充足',
      status: 'resolved',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      resolvedAt: new Date(Date.now() - 1800000).toISOString()
    }
  ]);

  const loadMonitoringData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      // 模拟实时数据更新
      setMetrics(prev => ({
        ...prev,
        cpu: { ...prev.cpu, usage: Math.random() * 100 },
        memory: { ...prev.memory, usage: Math.random() * 100 },
        network: {
          inbound: Math.random() * 200,
          outbound: Math.random() * 150
        }
      }));
    } catch (error) {
      toast({
        title: "加载失败",
        description: "无法加载监控数据",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const resolveAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId 
        ? { ...alert, status: 'resolved', resolvedAt: new Date().toISOString() }
        : alert
    ));
    
    toast({
      title: "操作成功",
      description: "告警已标记为已解决",
    });
  };

  const getAlertBadge = (level: string) => {
    const levelConfig = {
      info: { variant: 'outline' as const, label: '信息' },
      warning: { variant: 'secondary' as const, label: '警告' },
      error: { variant: 'destructive' as const, label: '错误' },
      critical: { variant: 'destructive' as const, label: '严重' }
    };
    const config = levelConfig[level as keyof typeof levelConfig];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getUsageColor = (usage: number) => {
    if (usage >= 90) return 'bg-red-500';
    if (usage >= 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  useEffect(() => {
    loadMonitoringData();
    const interval = setInterval(loadMonitoringData, 30000); // 30秒更新一次
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载监控数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 系统状态概览 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">系统状态</p>
                <p className="text-2xl font-bold text-green-700">正常</p>
                <p className="text-xs text-slate-500 mt-1">运行时间: 15天</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">活跃用户</p>
                <p className="text-2xl font-bold text-blue-700">1,234</p>
                <p className="text-xs text-slate-500 mt-1">在线用户数</p>
              </div>
              <Activity className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">API请求</p>
                <p className="text-2xl font-bold text-purple-700">45.2K</p>
                <p className="text-xs text-slate-500 mt-1">今日请求数</p>
              </div>
              <Server className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium">活跃告警</p>
                <p className="text-2xl font-bold text-orange-700">{alerts.filter(a => a.status === 'active').length}</p>
                <p className="text-xs text-slate-500 mt-1">需要处理</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 系统资源监控 */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="h-5 w-5" />
              CPU 监控
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">CPU 使用率</span>
                <span className="font-medium">{metrics.cpu.usage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-300 ${getUsageColor(metrics.cpu.usage)}`}
                  style={{ width: `${metrics.cpu.usage}%` }}
                ></div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-600">CPU 核心数:</span>
                  <span className="font-medium ml-2">{metrics.cpu.cores}</span>
                </div>
                <div>
                  <span className="text-slate-600">温度:</span>
                  <span className="font-medium ml-2">{metrics.cpu.temperature}°C</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="h-5 w-5" />
              内存监控
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">内存使用率</span>
                <span className="font-medium">{metrics.memory.usage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-300 ${getUsageColor(metrics.memory.usage)}`}
                  style={{ width: `${metrics.memory.usage}%` }}
                ></div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-600">已使用:</span>
                  <span className="font-medium ml-2">{metrics.memory.used}GB</span>
                </div>
                <div>
                  <span className="text-slate-600">总内存:</span>
                  <span className="font-medium ml-2">{metrics.memory.total}GB</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HardDrive className="h-5 w-5" />
              磁盘监控
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">磁盘使用率</span>
                <span className="font-medium">{metrics.disk.usage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-300 ${getUsageColor(metrics.disk.usage)}`}
                  style={{ width: `${metrics.disk.usage}%` }}
                ></div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-600">已使用:</span>
                  <span className="font-medium ml-2">{metrics.disk.used}GB</span>
                </div>
                <div>
                  <span className="text-slate-600">总容量:</span>
                  <span className="font-medium ml-2">{metrics.disk.total}GB</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wifi className="h-5 w-5" />
              网络监控
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">入站流量</span>
                    <span className="font-medium">{metrics.network.inbound.toFixed(1)} MB/s</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div 
                      className="h-2 bg-blue-500 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(metrics.network.inbound / 2, 100)}%` }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">出站流量</span>
                    <span className="font-medium">{metrics.network.outbound.toFixed(1)} MB/s</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div 
                      className="h-2 bg-green-500 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(metrics.network.outbound / 2, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 系统告警 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            系统告警
          </CardTitle>
          <CardDescription>系统监控告警和通知</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {alerts.map((alert) => (
              <div key={alert.id} className="flex items-start gap-4 p-4 border rounded-lg">
                <AlertTriangle className={`h-5 w-5 mt-0.5 ${
                  alert.level === 'critical' ? 'text-red-600' :
                  alert.level === 'error' ? 'text-red-500' :
                  alert.level === 'warning' ? 'text-yellow-500' : 'text-blue-500'
                }`} />
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-medium">{alert.title}</h4>
                    {getAlertBadge(alert.level)}
                    <Badge variant={alert.status === 'active' ? 'destructive' : 'outline'}>
                      {alert.status === 'active' ? '活跃' : '已解决'}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-600 mb-2">{alert.message}</p>
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span>创建时间: {new Date(alert.createdAt).toLocaleString()}</span>
                    {alert.resolvedAt && (
                      <span>解决时间: {new Date(alert.resolvedAt).toLocaleString()}</span>
                    )}
                  </div>
                </div>
                {alert.status === 'active' && (
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => resolveAlert(alert.id)}
                  >
                    标记解决
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
