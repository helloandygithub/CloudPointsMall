import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Headphones,
  Search,
  Download,
  Eye,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertTriangle,
  User
} from "lucide-react";

interface Ticket {
  id: string;
  ticketNumber: string;
  userId: string;
  userInfo: {
    nickname: string;
    mobile: string;
    avatar: string;
  };
  title: string;
  description: string;
  category: 'order' | 'points' | 'product' | 'account' | 'other';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  assignedAgent?: string;
  replies: TicketReply[];
  createdAt: string;
  updatedAt?: string;
  resolvedAt?: string;
}

interface TicketReply {
  id: string;
  senderType: 'user' | 'agent';
  senderName: string;
  content: string;
  timestamp: string;
}

export function TicketManagement() {
  const { toast } = useToast();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showTicketDetail, setShowTicketDetail] = useState(false);
  const [replyContent, setReplyContent] = useState('');

  // 加载工单数据
  const loadTickets = async () => {
    try {
      const mockTickets: Ticket[] = [
        {
          id: '1',
          ticketNumber: 'TK202511250001',
          userId: 'user1',
          userInfo: {
            nickname: '张三',
            mobile: '138****1234',
            avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face'
          },
          title: '订单发货问题',
          description: '我的订单已经支付了，但是一直没有发货，请帮忙查看一下',
          category: 'order',
          priority: 'high',
          status: 'open',
          replies: [
            {
              id: 'r1',
              senderType: 'user',
              senderName: '张三',
              content: '我的订单已经支付了，但是一直没有发货，请帮忙查看一下',
              timestamp: new Date(Date.now() - 3600000).toISOString()
            }
          ],
          createdAt: new Date(Date.now() - 3600000).toISOString()
        },
        {
          id: '2',
          ticketNumber: 'TK202511240002',
          userId: 'user2',
          userInfo: {
            nickname: '李四',
            mobile: '139****5678',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face'
          },
          title: '积分没有到账',
          description: '参与了晒单活动，但是积分一直没有到账',
          category: 'points',
          priority: 'normal',
          status: 'in_progress',
          assignedAgent: '客服小王',
          replies: [
            {
              id: 'r2',
              senderType: 'user',
              senderName: '李四',
              content: '参与了晒单活动，但是积分一直没有到账',
              timestamp: new Date(Date.now() - 86400000).toISOString()
            },
            {
              id: 'r3',
              senderType: 'agent',
              senderName: '客服小王',
              content: '您好，我来帮您查询一下积分发放情况',
              timestamp: new Date(Date.now() - 82800000).toISOString()
            }
          ],
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          updatedAt: new Date(Date.now() - 82800000).toISOString()
        },
        {
          id: '3',
          ticketNumber: 'TK202511230003',
          userId: 'user3',
          userInfo: {
            nickname: '王五',
            mobile: '150****9012',
            avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face'
          },
          title: '账户登录问题',
          description: '无法登录账户，提示密码错误',
          category: 'account',
          priority: 'urgent',
          status: 'resolved',
          assignedAgent: '客服小李',
          replies: [
            {
              id: 'r4',
              senderType: 'user',
              senderName: '王五',
              content: '无法登录账户，提示密码错误',
              timestamp: new Date(Date.now() - 172800000).toISOString()
            },
            {
              id: 'r5',
              senderType: 'agent',
              senderName: '客服小李',
              content: '请您尝试重置密码，我已经为您发送了重置链接',
              timestamp: new Date(Date.now() - 169200000).toISOString()
            },
            {
              id: 'r6',
              senderType: 'user',
              senderName: '王五',
              content: '已经重置成功，可以正常登录了，谢谢！',
              timestamp: new Date(Date.now() - 165600000).toISOString()
            }
          ],
          createdAt: new Date(Date.now() - 172800000).toISOString(),
          updatedAt: new Date(Date.now() - 165600000).toISOString(),
          resolvedAt: new Date(Date.now() - 165600000).toISOString()
        }
      ];
      setTickets(mockTickets);
    } catch (error) {
      console.error("Failed to load tickets:", error);
      toast({
        title: "加载失败",
        description: "无法加载工单数据，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 工单操作
  const handleTicketAction = async (ticketId: string, action: 'assign' | 'resolve' | 'close' | 'reopen') => {
    try {
      setTickets(prev => prev.map(ticket => {
        if (ticket.id === ticketId) {
          const updates: Partial<Ticket> = {
            updatedAt: new Date().toISOString()
          };
          
          switch (action) {
            case 'assign':
              updates.status = 'in_progress';
              updates.assignedAgent = '当前客服';
              break;
            case 'resolve':
              updates.status = 'resolved';
              updates.resolvedAt = new Date().toISOString();
              break;
            case 'close':
              updates.status = 'closed';
              break;
            case 'reopen':
              updates.status = 'open';
              break;
          }
          
          return { ...ticket, ...updates };
        }
        return ticket;
      }));

      const actionText = {
        assign: '分配',
        resolve: '解决',
        close: '关闭',
        reopen: '重新打开'
      };

      toast({
        title: "操作成功",
        description: `工单${actionText[action]}操作已完成`,
      });
    } catch (error) {
      console.error("Failed to perform ticket action:", error);
      toast({
        title: "操作失败",
        description: "工单操作失败，请稍后重试",
        variant: "destructive",
      });
    }
  };

  // 添加回复
  const addReply = async () => {
    if (!replyContent.trim() || !selectedTicket) return;

    try {
      const newReply: TicketReply = {
        id: Date.now().toString(),
        senderType: 'agent',
        senderName: '当前客服',
        content: replyContent.trim(),
        timestamp: new Date().toISOString()
      };

      setTickets(prev => prev.map(ticket => {
        if (ticket.id === selectedTicket.id) {
          return {
            ...ticket,
            replies: [...ticket.replies, newReply],
            updatedAt: new Date().toISOString()
          };
        }
        return ticket;
      }));

      // 更新选中的工单
      setSelectedTicket(prev => prev ? {
        ...prev,
        replies: [...prev.replies, newReply]
      } : null);

      setReplyContent('');
      
      toast({
        title: "回复成功",
        description: "回复已发送给用户",
      });
    } catch (error) {
      console.error("Failed to add reply:", error);
      toast({
        title: "回复失败",
        description: "回复发送失败，请稍后重试",
        variant: "destructive",
      });
    }
  };

  // 筛选工单
  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = !searchTerm || 
      ticket.ticketNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.userInfo.nickname.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || ticket.status === statusFilter;
    const matchesPriority = !priorityFilter || ticket.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // 获取状态标签
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      open: { variant: 'secondary' as const, label: '待处理', icon: Clock },
      in_progress: { variant: 'default' as const, label: '处理中', icon: MessageSquare },
      resolved: { variant: 'outline' as const, label: '已解决', icon: CheckCircle },
      closed: { variant: 'outline' as const, label: '已关闭', icon: CheckCircle }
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

  // 获取优先级标签
  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      low: { variant: 'outline' as const, label: '低', color: 'text-slate-600' },
      normal: { variant: 'secondary' as const, label: '普通', color: 'text-blue-600' },
      high: { variant: 'default' as const, label: '高', color: 'text-orange-600' },
      urgent: { variant: 'destructive' as const, label: '紧急', color: 'text-red-600' }
    };
    const config = priorityConfig[priority as keyof typeof priorityConfig];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  // 获取分类标签
  const getCategoryLabel = (category: string) => {
    const categoryMap = {
      order: '订单问题',
      points: '积分问题',
      product: '商品问题',
      account: '账户问题',
      other: '其他问题'
    };
    return categoryMap[category as keyof typeof categoryMap] || category;
  };

  // 渲染工单详情
  const renderTicketDetail = () => {
    if (!selectedTicket) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">工单详情</h3>
              <Button variant="ghost" onClick={() => setShowTicketDetail(false)}>×</Button>
            </div>

            <div className="space-y-6">
              {/* 工单基本信息 */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3">工单信息</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">工单号:</span>
                      <span className="font-medium">{selectedTicket.ticketNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">状态:</span>
                      <span>{getStatusBadge(selectedTicket.status)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">优先级:</span>
                      <span>{getPriorityBadge(selectedTicket.priority)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">分类:</span>
                      <span>{getCategoryLabel(selectedTicket.category)}</span>
                    </div>
                    {selectedTicket.assignedAgent && (
                      <div className="flex justify-between">
                        <span className="text-slate-600">负责人:</span>
                        <span>{selectedTicket.assignedAgent}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">用户信息</h4>
                  <div className="flex items-start gap-3">
                    <img 
                      src={selectedTicket.userInfo.avatar} 
                      alt={selectedTicket.userInfo.nickname}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div className="text-sm">
                      <p className="font-medium">{selectedTicket.userInfo.nickname}</p>
                      <p className="text-slate-600">{selectedTicket.userInfo.mobile}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 工单标题和描述 */}
              <div>
                <h4 className="font-medium mb-3">问题描述</h4>
                <div className="p-4 border rounded-lg">
                  <h5 className="font-medium mb-2">{selectedTicket.title}</h5>
                  <p className="text-slate-600">{selectedTicket.description}</p>
                </div>
              </div>

              {/* 对话记录 */}
              <div>
                <h4 className="font-medium mb-3">对话记录</h4>
                <div className="space-y-4 max-h-60 overflow-y-auto">
                  {selectedTicket.replies.map((reply) => (
                    <div
                      key={reply.id}
                      className={`flex ${reply.senderType === 'agent' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-md px-4 py-2 rounded-lg ${
                        reply.senderType === 'agent'
                          ? 'bg-blue-500 text-white'
                          : 'bg-slate-100 text-slate-900'
                      }`}>
                        <p className="text-sm">{reply.content}</p>
                        <p className={`text-xs mt-1 ${
                          reply.senderType === 'agent' ? 'text-blue-100' : 'text-slate-500'
                        }`}>
                          {reply.senderName} · {new Date(reply.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 回复输入 */}
              {selectedTicket.status !== 'closed' && (
                <div>
                  <h4 className="font-medium mb-3">添加回复</h4>
                  <div className="space-y-3">
                    <textarea
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder="输入回复内容..."
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                    />
                    <Button onClick={addReply} disabled={!replyContent.trim()}>
                      发送回复
                    </Button>
                  </div>
                </div>
              )}

              {/* 操作按钮 */}
              <div className="flex gap-2 pt-4 border-t">
                {selectedTicket.status === 'open' && (
                  <Button onClick={() => handleTicketAction(selectedTicket.id, 'assign')}>
                    接受处理
                  </Button>
                )}
                {selectedTicket.status === 'in_progress' && (
                  <Button onClick={() => handleTicketAction(selectedTicket.id, 'resolve')}>
                    标记解决
                  </Button>
                )}
                {selectedTicket.status === 'resolved' && (
                  <>
                    <Button onClick={() => handleTicketAction(selectedTicket.id, 'close')}>
                      关闭工单
                    </Button>
                    <Button variant="outline" onClick={() => handleTicketAction(selectedTicket.id, 'reopen')}>
                      重新打开
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  useEffect(() => {
    loadTickets();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载工单数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 工单统计 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">总工单数</p>
                <p className="text-3xl font-bold text-blue-700">{tickets.length}</p>
                <p className="text-xs text-slate-500 mt-1">累计工单</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Headphones className="h-8 w-8 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium">待处理</p>
                <p className="text-3xl font-bold text-orange-700">
                  {tickets.filter(t => t.status === 'open').length}
                </p>
                <p className="text-xs text-slate-500 mt-1">等待处理</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <Clock className="h-8 w-8 text-orange-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">处理中</p>
                <p className="text-3xl font-bold text-purple-700">
                  {tickets.filter(t => t.status === 'in_progress').length}
                </p>
                <p className="text-xs text-slate-500 mt-1">正在处理</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <MessageSquare className="h-8 w-8 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 font-medium">紧急工单</p>
                <p className="text-3xl font-bold text-red-700">
                  {tickets.filter(t => t.priority === 'urgent').length}
                </p>
                <p className="text-xs text-slate-500 mt-1">需优先处理</p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <AlertTriangle className="h-8 w-8 text-red-500" />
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
                  placeholder="搜索工单..." 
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
                <option value="open">待处理</option>
                <option value="in_progress">处理中</option>
                <option value="resolved">已解决</option>
                <option value="closed">已关闭</option>
              </select>
              <select 
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">全部优先级</option>
                <option value="urgent">紧急</option>
                <option value="high">高</option>
                <option value="normal">普通</option>
                <option value="low">低</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 工单列表 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Headphones className="h-5 w-5" />
            工单管理
          </CardTitle>
          <CardDescription>管理用户提交的问题和投诉</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredTickets.length === 0 ? (
            <div className="text-center py-12">
              <Headphones className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-500 mb-2">暂无工单</p>
              <p className="text-sm text-slate-400">没有找到符合条件的工单</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left p-3 font-medium text-slate-600">工单号</th>
                    <th className="text-left p-3 font-medium text-slate-600">用户</th>
                    <th className="text-left p-3 font-medium text-slate-600">标题</th>
                    <th className="text-left p-3 font-medium text-slate-600">分类</th>
                    <th className="text-left p-3 font-medium text-slate-600">优先级</th>
                    <th className="text-left p-3 font-medium text-slate-600">状态</th>
                    <th className="text-left p-3 font-medium text-slate-600">创建时间</th>
                    <th className="text-left p-3 font-medium text-slate-600">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTickets.map((ticket) => (
                    <tr key={ticket.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="p-3">
                        <div className="font-medium text-blue-600">{ticket.ticketNumber}</div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <img 
                            src={ticket.userInfo.avatar} 
                            alt={ticket.userInfo.nickname}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <div>
                            <p className="text-sm font-medium">{ticket.userInfo.nickname}</p>
                            <p className="text-xs text-slate-500">{ticket.userInfo.mobile}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <p className="text-sm font-medium truncate max-w-48">{ticket.title}</p>
                      </td>
                      <td className="p-3">
                        <Badge variant="outline">{getCategoryLabel(ticket.category)}</Badge>
                      </td>
                      <td className="p-3">
                        {getPriorityBadge(ticket.priority)}
                      </td>
                      <td className="p-3">
                        {getStatusBadge(ticket.status)}
                      </td>
                      <td className="p-3">
                        <div className="text-sm">
                          <p>{new Date(ticket.createdAt).toLocaleDateString()}</p>
                          <p className="text-xs text-slate-500">
                            {new Date(ticket.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1">
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => {
                              setSelectedTicket(ticket);
                              setShowTicketDetail(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          
                          {ticket.status === 'open' && (
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-blue-600"
                              onClick={() => handleTicketAction(ticket.id, 'assign')}
                            >
                              接受
                            </Button>
                          )}
                          
                          {ticket.status === 'in_progress' && (
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="text-green-600"
                              onClick={() => handleTicketAction(ticket.id, 'resolve')}
                            >
                              解决
                            </Button>
                          )}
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

      {/* 工单详情弹窗 */}
      {showTicketDetail && renderTicketDetail()}
    </div>
  );
}
