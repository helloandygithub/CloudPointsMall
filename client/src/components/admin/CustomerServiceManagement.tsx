import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  MessageCircle,
  Search,
  Send,
  Smile,
  Paperclip,
  Phone,
  Video,
  User,
  Clock,
  CheckCircle
} from "lucide-react";

interface ChatSession {
  id: string;
  userId: string;
  userInfo: {
    nickname: string;
    mobile: string;
    avatar: string;
  };
  status: 'online' | 'offline';
  unreadCount: number;
  lastMessage: string;
  lastMessageTime: string;
  messages: ChatMessage[];
  assignedAgent?: string;
  priority: 'low' | 'normal' | 'high';
  tags: string[];
  createdAt: string;
}

interface ChatMessage {
  id: string;
  senderType: 'user' | 'agent';
  senderName: string;
  content: string;
  timestamp: string;
  type: 'text' | 'image' | 'file';
}

export function CustomerServiceManagement() {
  const { toast } = useToast();
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // 加载聊天会话数据
  const loadChatSessions = async () => {
    try {
      const mockSessions: ChatSession[] = [
        {
          id: '1',
          userId: 'user1',
          userInfo: {
            nickname: '张三',
            mobile: '138****1234',
            avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face'
          },
          status: 'online',
          unreadCount: 2,
          lastMessage: '请问我的订单什么时候发货？',
          lastMessageTime: new Date(Date.now() - 300000).toISOString(),
          assignedAgent: '客服小王',
          priority: 'high',
          tags: ['订单咨询', '发货'],
          messages: [
            {
              id: 'm1',
              senderType: 'user',
              senderName: '张三',
              content: '你好，我想咨询一下订单问题',
              timestamp: new Date(Date.now() - 1800000).toISOString(),
              type: 'text'
            },
            {
              id: 'm2',
              senderType: 'agent',
              senderName: '客服小王',
              content: '您好！很高兴为您服务，请问有什么可以帮助您的？',
              timestamp: new Date(Date.now() - 1740000).toISOString(),
              type: 'text'
            },
            {
              id: 'm3',
              senderType: 'user',
              senderName: '张三',
              content: '请问我的订单什么时候发货？',
              timestamp: new Date(Date.now() - 300000).toISOString(),
              type: 'text'
            }
          ],
          createdAt: new Date(Date.now() - 86400000).toISOString()
        },
        {
          id: '2',
          userId: 'user2',
          userInfo: {
            nickname: '李四',
            mobile: '139****5678',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face'
          },
          status: 'online',
          unreadCount: 0,
          lastMessage: '好的，谢谢您的帮助',
          lastMessageTime: new Date(Date.now() - 3600000).toISOString(),
          assignedAgent: '客服小李',
          priority: 'normal',
          tags: ['积分咨询'],
          messages: [
            {
              id: 'm4',
              senderType: 'user',
              senderName: '李四',
              content: '积分什么时候到账？',
              timestamp: new Date(Date.now() - 7200000).toISOString(),
              type: 'text'
            },
            {
              id: 'm5',
              senderType: 'agent',
              senderName: '客服小李',
              content: '您的积分申请已经审核通过，积分会在24小时内到账',
              timestamp: new Date(Date.now() - 3900000).toISOString(),
              type: 'text'
            },
            {
              id: 'm6',
              senderType: 'user',
              senderName: '李四',
              content: '好的，谢谢您的帮助',
              timestamp: new Date(Date.now() - 3600000).toISOString(),
              type: 'text'
            }
          ],
          createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
        }
      ];
      setChatSessions(mockSessions);
    } catch (error) {
      console.error("Failed to load chat sessions:", error);
      toast({
        title: "加载失败",
        description: "无法加载聊天会话，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 发送消息
  const sendMessage = async () => {
    if (!newMessage.trim() || !activeChatId) return;

    try {
      const newMsg: ChatMessage = {
        id: Date.now().toString(),
        senderType: 'agent',
        senderName: '当前客服',
        content: newMessage.trim(),
        timestamp: new Date().toISOString(),
        type: 'text'
      };

      setChatSessions(prev => prev.map(session => {
        if (session.id === activeChatId) {
          return {
            ...session,
            messages: [...session.messages, newMsg],
            lastMessage: newMessage.trim(),
            lastMessageTime: new Date().toISOString()
          };
        }
        return session;
      }));

      setNewMessage('');
      
      toast({
        title: "消息发送成功",
        description: "消息已发送给用户",
      });
    } catch (error) {
      console.error("Failed to send message:", error);
      toast({
        title: "发送失败",
        description: "消息发送失败，请稍后重试",
        variant: "destructive",
      });
    }
  };

  // 标记会话为已读
  const markAsRead = (sessionId: string) => {
    setChatSessions(prev => prev.map(session => 
      session.id === sessionId 
        ? { ...session, unreadCount: 0 }
        : session
    ));
  };

  // 筛选会话
  const filteredSessions = chatSessions.filter(session => {
    const matchesSearch = !searchTerm || 
      session.userInfo.nickname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.userInfo.mobile.includes(searchTerm) ||
      session.lastMessage.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || session.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // 获取优先级标签
  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      low: { variant: 'outline' as const, label: '低' },
      normal: { variant: 'secondary' as const, label: '普通' },
      high: { variant: 'destructive' as const, label: '紧急' }
    };
    const config = priorityConfig[priority as keyof typeof priorityConfig];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  useEffect(() => {
    loadChatSessions();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载客服会话中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 客服统计 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">总会话数</p>
                <p className="text-3xl font-bold text-blue-700">{chatSessions.length}</p>
                <p className="text-xs text-slate-500 mt-1">累计客服会话</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <MessageCircle className="h-8 w-8 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">在线用户</p>
                <p className="text-3xl font-bold text-green-700">
                  {chatSessions.filter(s => s.status === 'online').length}
                </p>
                <p className="text-xs text-slate-500 mt-1">当前在线</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <User className="h-8 w-8 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 font-medium">待回复</p>
                <p className="text-3xl font-bold text-red-700">
                  {chatSessions.reduce((sum, s) => sum + s.unreadCount, 0)}
                </p>
                <p className="text-xs text-slate-500 mt-1">未读消息</p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <Clock className="h-8 w-8 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">紧急会话</p>
                <p className="text-3xl font-bold text-purple-700">
                  {chatSessions.filter(s => s.priority === 'high').length}
                </p>
                <p className="text-xs text-slate-500 mt-1">需优先处理</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <CheckCircle className="h-8 w-8 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 客服界面 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            在线客服管理
          </CardTitle>
          <CardDescription>管理用户咨询和客服对话</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[600px] flex">
            {/* 左侧会话列表 */}
            <div className="w-80 border-r border-slate-200 bg-white flex flex-col">
              {/* 搜索栏 */}
              <div className="p-4 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="搜索用户..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">全部</option>
                    <option value="online">在线</option>
                    <option value="offline">离线</option>
                  </select>
                </div>
              </div>

              {/* 会话列表 */}
              <div className="flex-1 overflow-y-auto">
                {filteredSessions.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageCircle className="h-12 w-12 text-slate-400 mx-auto mb-3" />
                    <p className="text-slate-500">暂无客服会话</p>
                  </div>
                ) : (
                  <div className="space-y-1 p-2">
                    {filteredSessions.map((session) => (
                      <div
                        key={session.id}
                        onClick={() => {
                          setActiveChatId(session.id);
                          markAsRead(session.id);
                        }}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          activeChatId === session.id 
                            ? 'bg-blue-50 border border-blue-200' 
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="relative">
                            <img 
                              src={session.userInfo.avatar} 
                              alt={session.userInfo.nickname}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                            <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                              session.status === 'online' ? 'bg-green-500' : 'bg-slate-400'
                            }`}></div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <p className="font-medium text-sm text-slate-900 truncate">
                                {session.userInfo.nickname}
                              </p>
                              <div className="flex items-center gap-1">
                                {getPriorityBadge(session.priority)}
                                {session.unreadCount > 0 && (
                                  <span className="px-1.5 py-0.5 bg-red-500 text-white text-xs rounded-full">
                                    {session.unreadCount}
                                  </span>
                                )}
                              </div>
                            </div>
                            <p className="text-xs text-slate-500 mb-1">{session.userInfo.mobile}</p>
                            <p className="text-sm text-slate-600 truncate">
                              {session.lastMessage}
                            </p>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-xs text-slate-500">
                                {new Date(session.lastMessageTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              </span>
                              {session.assignedAgent && (
                                <span className="text-xs text-blue-600">
                                  {session.assignedAgent}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 右侧聊天区域 */}
            <div className="flex-1 flex flex-col bg-slate-50">
              {activeChatId ? (
                <>
                  {/* 聊天头部 */}
                  <div className="bg-white border-b border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img 
                          src={chatSessions.find(s => s.id === activeChatId)?.userInfo.avatar} 
                          alt=""
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-medium text-slate-900">
                            {chatSessions.find(s => s.id === activeChatId)?.userInfo.nickname}
                          </p>
                          <p className="text-sm text-slate-500">
                            {chatSessions.find(s => s.id === activeChatId)?.userInfo.mobile}
                          </p>
                        </div>
                        <div className={`px-2 py-1 rounded-full text-xs ${
                          chatSessions.find(s => s.id === activeChatId)?.status === 'online'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {chatSessions.find(s => s.id === activeChatId)?.status === 'online' ? '在线' : '离线'}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm">
                          <Phone className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Video className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* 消息区域 */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {chatSessions.find(s => s.id === activeChatId)?.messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.senderType === 'agent' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          message.senderType === 'agent'
                            ? 'bg-blue-500 text-white'
                            : 'bg-white text-slate-900 border'
                        }`}>
                          <p className="text-sm">{message.content}</p>
                          <p className={`text-xs mt-1 ${
                            message.senderType === 'agent' ? 'text-blue-100' : 'text-slate-500'
                          }`}>
                            {new Date(message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 消息输入区域 */}
                  <div className="bg-white border-t border-slate-200 p-4">
                    <div className="flex items-center gap-3">
                      <Button variant="ghost" size="sm">
                        <Paperclip className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Smile className="h-4 w-4" />
                      </Button>
                      <div className="flex-1 flex items-center gap-2">
                        <input
                          type="text"
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                          placeholder="输入消息..."
                          className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <Button 
                          onClick={sendMessage}
                          disabled={!newMessage.trim()}
                          className="px-4"
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {/* 快速回复 */}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {['您好，有什么可以帮助您的？', '请稍等，我来为您查询', '感谢您的反馈', '问题已为您解决'].map((quickReply) => (
                        <button
                          key={quickReply}
                          onClick={() => setNewMessage(quickReply)}
                          className="px-3 py-1 text-sm bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"
                        >
                          {quickReply}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <MessageCircle className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-500 mb-2">选择一个会话</p>
                    <p className="text-sm text-slate-400">从左侧列表中选择用户开始客服对话</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
