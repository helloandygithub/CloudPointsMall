import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  Search,
  Filter,
  Download,
  RefreshCw,
  Calendar,
  User,
  Activity,
  AlertTriangle,
  Info,
  CheckCircle,
  XCircle,
  Eye
} from "lucide-react";

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error' | 'debug';
  category: 'system' | 'user' | 'security' | 'api' | 'database' | 'payment';
  action: string;
  message: string;
  userId?: string;
  userInfo?: {
    nickname: string;
    email: string;
  };
  ip: string;
  userAgent?: string;
  details?: any;
  source: string;
}

export function LogManagement() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dateRange, setDateRange] = useState('today');
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: '1',
      timestamp: new Date().toISOString(),
      level: 'info',
      category: 'user',
      action: '用户登录',
      message: '用户成功登录系统',
      userId: 'user_123',
      userInfo: {
        nickname: '张三',
        email: 'zhangsan@example.com'
      },
      ip: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      source: 'Web端'
    },
    {
      id: '2',
      timestamp: new Date(Date.now() - 300000).toISOString(),
      level: 'warning',
      category: 'security',
      action: '登录失败',
      message: '用户登录失败，密码错误',
      ip: '192.168.1.101',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      details: {
        attempts: 3,
        reason: 'invalid_password'
      },
      source: 'Web端'
    },
    {
      id: '3',
      timestamp: new Date(Date.now() - 600000).toISOString(),
      level: 'error',
      category: 'system',
      action: '系统错误',
      message: '数据库连接超时',
      ip: '127.0.0.1',
      details: {
        error: 'Connection timeout',
        database: 'main',
        query: 'SELECT * FROM users'
      },
      source: '系统'
    },
    {
      id: '4',
      timestamp: new Date(Date.now() - 900000).toISOString(),
      level: 'info',
      category: 'api',
      action: 'API调用',
      message: '获取用户信息API调用成功',
      userId: 'user_456',
      userInfo: {
        nickname: '李四',
        email: 'lisi@example.com'
      },
      ip: '192.168.1.102',
      details: {
        endpoint: '/api/user/profile',
        method: 'GET',
        responseTime: '120ms'
      },
      source: 'API'
    },
    {
      id: '5',
      timestamp: new Date(Date.now() - 1200000).toISOString(),
      level: 'info',
      category: 'payment',
      action: '支付成功',
      message: '用户完成积分兑换支付',
      userId: 'user_789',
      userInfo: {
        nickname: '王五',
        email: 'wangwu@example.com'
      },
      ip: '192.168.1.103',
      details: {
        orderId: 'ORD202411250001',
        amount: 100,
        points: 1000,
        paymentMethod: '积分'
      },
      source: '支付系统'
    }
  ]);

  const loadLogs = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      // 这里会调用真实的API获取日志数据
    } catch (error) {
      toast({
        title: "加载失败",
        description: "无法加载日志数据",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const exportLogs = () => {
    toast({
      title: "导出成功",
      description: "日志文件已开始导出，请稍后下载",
    });
  };

  const getLevelBadge = (level: string) => {
    const levelConfig = {
      info: { variant: 'default' as const, label: '信息', icon: Info, color: 'text-blue-600' },
      warning: { variant: 'secondary' as const, label: '警告', icon: AlertTriangle, color: 'text-yellow-600' },
      error: { variant: 'destructive' as const, label: '错误', icon: XCircle, color: 'text-red-600' },
      debug: { variant: 'outline' as const, label: '调试', icon: CheckCircle, color: 'text-green-600' }
    };
    const config = levelConfig[level as keyof typeof levelConfig];
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const getCategoryLabel = (category: string) => {
    const categoryMap = {
      system: '系统',
      user: '用户',
      security: '安全',
      api: 'API',
      database: '数据库',
      payment: '支付'
    };
    return categoryMap[category as keyof typeof categoryMap] || category;
  };

  const getCategoryIcon = (category: string) => {
    const iconMap = {
      system: Activity,
      user: User,
      security: AlertTriangle,
      api: FileText,
      database: FileText,
      payment: CheckCircle
    };
    return iconMap[category as keyof typeof iconMap] || FileText;
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = !searchTerm || 
      log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.userInfo?.nickname && log.userInfo.nickname.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesLevel = !levelFilter || log.level === levelFilter;
    const matchesCategory = !categoryFilter || log.category === categoryFilter;
    
    // 简单的日期过滤
    let matchesDate = true;
    if (dateRange === 'today') {
      const today = new Date().toDateString();
      matchesDate = new Date(log.timestamp).toDateString() === today;
    } else if (dateRange === 'week') {
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      matchesDate = new Date(log.timestamp) >= weekAgo;
    }
    
    return matchesSearch && matchesLevel && matchesCategory && matchesDate;
  });

  const showLogDetail = (log: LogEntry) => {
    setSelectedLog(log);
    setShowDetail(true);
  };

  useEffect(() => {
    loadLogs();
  }, [dateRange]);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载日志数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 日志统计 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">总日志数</p>
                <p className="text-3xl font-bold text-blue-700">{logs.length}</p>
                <p className="text-xs text-slate-500 mt-1">今日记录</p>
              </div>
              <FileText className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 font-medium">错误日志</p>
                <p className="text-3xl font-bold text-red-700">{logs.filter(l => l.level === 'error').length}</p>
                <p className="text-xs text-slate-500 mt-1">需要关注</p>
              </div>
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-600 font-medium">警告日志</p>
                <p className="text-3xl font-bold text-yellow-700">{logs.filter(l => l.level === 'warning').length}</p>
                <p className="text-xs text-slate-500 mt-1">需要注意</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">用户活动</p>
                <p className="text-3xl font-bold text-green-700">{logs.filter(l => l.category === 'user').length}</p>
                <p className="text-xs text-slate-500 mt-1">用户操作</p>
              </div>
              <User className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 操作栏 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => loadLogs()} disabled={loading} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                刷新日志
              </Button>
              <Button variant="outline" onClick={exportLogs} className="gap-2">
                <Download className="h-4 w-4" />
                导出日志
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="搜索日志..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <select 
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">全部级别</option>
                <option value="info">信息</option>
                <option value="warning">警告</option>
                <option value="error">错误</option>
                <option value="debug">调试</option>
              </select>
              <select 
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">全部分类</option>
                <option value="system">系统</option>
                <option value="user">用户</option>
                <option value="security">安全</option>
                <option value="api">API</option>
                <option value="database">数据库</option>
                <option value="payment">支付</option>
              </select>
              <select 
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="today">今天</option>
                <option value="week">近7天</option>
                <option value="month">近30天</option>
                <option value="all">全部</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 日志列表 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            系统日志
          </CardTitle>
          <CardDescription>查看系统操作日志和审计追踪</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredLogs.map((log) => {
              const CategoryIcon = getCategoryIcon(log.category);
              return (
                <div key={log.id} className="border rounded-lg p-4 hover:bg-slate-50">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="p-2 bg-slate-100 rounded-lg">
                        <CategoryIcon className="h-4 w-4 text-slate-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-medium">{log.action}</span>
                          {getLevelBadge(log.level)}
                          <Badge variant="outline">{getCategoryLabel(log.category)}</Badge>
                        </div>
                        
                        <p className="text-slate-600 mb-2">{log.message}</p>
                        
                        <div className="grid md:grid-cols-4 gap-4 text-sm text-slate-500">
                          <div>
                            <span className="font-medium">时间:</span>
                            <span className="ml-1">{new Date(log.timestamp).toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="font-medium">IP:</span>
                            <span className="ml-1">{log.ip}</span>
                          </div>
                          <div>
                            <span className="font-medium">来源:</span>
                            <span className="ml-1">{log.source}</span>
                          </div>
                          {log.userInfo && (
                            <div>
                              <span className="font-medium">用户:</span>
                              <span className="ml-1">{log.userInfo.nickname}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => showLogDetail(log)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 日志详情弹窗 */}
      {showDetail && selectedLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-3xl w-full mx-4 max-h-96 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">日志详情</h3>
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
                {getLevelBadge(selectedLog.level)}
                <Badge variant="outline">{getCategoryLabel(selectedLog.category)}</Badge>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">基本信息</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">操作:</span>
                      <span className="ml-2">{selectedLog.action}</span>
                    </div>
                    <div>
                      <span className="font-medium">时间:</span>
                      <span className="ml-2">{new Date(selectedLog.timestamp).toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="font-medium">来源:</span>
                      <span className="ml-2">{selectedLog.source}</span>
                    </div>
                    <div>
                      <span className="font-medium">IP地址:</span>
                      <span className="ml-2">{selectedLog.ip}</span>
                    </div>
                  </div>
                </div>
                
                {selectedLog.userInfo && (
                  <div>
                    <h4 className="font-medium mb-2">用户信息</h4>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium">用户名:</span>
                        <span className="ml-2">{selectedLog.userInfo.nickname}</span>
                      </div>
                      <div>
                        <span className="font-medium">邮箱:</span>
                        <span className="ml-2">{selectedLog.userInfo.email}</span>
                      </div>
                      <div>
                        <span className="font-medium">用户ID:</span>
                        <span className="ml-2">{selectedLog.userId}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <div>
                <h4 className="font-medium mb-2">详细信息</h4>
                <p className="text-sm text-slate-600 mb-2">{selectedLog.message}</p>
                {selectedLog.userAgent && (
                  <div className="text-sm">
                    <span className="font-medium">User Agent:</span>
                    <p className="text-slate-600 break-all">{selectedLog.userAgent}</p>
                  </div>
                )}
              </div>
              
              {selectedLog.details && (
                <div>
                  <h4 className="font-medium mb-2">附加数据</h4>
                  <pre className="bg-slate-100 p-3 rounded-lg text-sm overflow-x-auto">
                    {JSON.stringify(selectedLog.details, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
