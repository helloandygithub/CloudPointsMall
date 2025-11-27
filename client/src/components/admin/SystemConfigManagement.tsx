import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Settings,
  Globe,
  Coins,
  Mail,
  MessageSquare,
  Save,
  RefreshCw,
  Eye,
  EyeOff
} from "lucide-react";

interface SystemConfig {
  // 基础配置
  siteName: string;
  siteDescription: string;
  siteLogo: string;
  contactEmail: string;
  contactPhone: string;
  companyAddress: string;
  
  // 积分规则配置
  registerBonus: number;
  shareOrderRate: number;
  cloudSubsidyRate: number;
  referralBonus: number;
  pointsExpireDays: number;
  minExchangePoints: number;
  
  // 邮件配置
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  smtpFromName: string;
  smtpFromEmail: string;
  
  // 短信配置
  smsProvider: string;
  smsApiKey: string;
  smsApiSecret: string;
  smsSignature: string;
  
  // 系统设置
  maintenanceMode: boolean;
  registrationEnabled: boolean;
  maxLoginAttempts: number;
  sessionTimeout: number;
}

export function SystemConfigManagement() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'basic' | 'points' | 'email' | 'sms' | 'system'>('basic');
  const [config, setConfig] = useState<SystemConfig>({
    // 基础配置
    siteName: 'CloudPointsMall',
    siteDescription: '基于积分系统的电商平台',
    siteLogo: '/logo.png',
    contactEmail: 'contact@cloudpointsmall.com',
    contactPhone: '400-123-4567',
    companyAddress: '北京市朝阳区xxx大厦xxx室',
    
    // 积分规则配置
    registerBonus: 100,
    shareOrderRate: 15,
    cloudSubsidyRate: 20,
    referralBonus: 50,
    pointsExpireDays: 365,
    minExchangePoints: 100,
    
    // 邮件配置
    smtpHost: 'smtp.qq.com',
    smtpPort: 587,
    smtpUser: 'noreply@cloudpointsmall.com',
    smtpPassword: '',
    smtpFromName: 'CloudPointsMall',
    smtpFromEmail: 'noreply@cloudpointsmall.com',
    
    // 短信配置
    smsProvider: 'aliyun',
    smsApiKey: '',
    smsApiSecret: '',
    smsSignature: 'CloudPointsMall',
    
    // 系统设置
    maintenanceMode: false,
    registrationEnabled: true,
    maxLoginAttempts: 5,
    sessionTimeout: 7200
  });
  
  const [loading, setLoading] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  // 保存配置
  const saveConfig = async (category: string) => {
    setLoading(true);
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "保存成功",
        description: `${category}配置已保存`,
      });
    } catch (error) {
      console.error("Failed to save config:", error);
      toast({
        title: "保存失败",
        description: "配置保存失败，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 测试邮件配置
  const testEmailConfig = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast({
        title: "测试成功",
        description: "邮件配置测试通过，测试邮件已发送",
      });
    } catch (error) {
      toast({
        title: "测试失败",
        description: "邮件配置测试失败，请检查配置",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 测试短信配置
  const testSmsConfig = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast({
        title: "测试成功",
        description: "短信配置测试通过",
      });
    } catch (error) {
      toast({
        title: "测试失败",
        description: "短信配置测试失败，请检查配置",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 更新配置值
  const updateConfig = (key: keyof SystemConfig, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  // 渲染基础配置
  const renderBasicConfig = () => (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-2">网站名称</label>
          <input
            type="text"
            value={config.siteName}
            onChange={(e) => updateConfig('siteName', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">网站描述</label>
          <input
            type="text"
            value={config.siteDescription}
            onChange={(e) => updateConfig('siteDescription', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">网站Logo</label>
          <input
            type="text"
            value={config.siteLogo}
            onChange={(e) => updateConfig('siteLogo', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Logo文件路径"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">联系邮箱</label>
          <input
            type="email"
            value={config.contactEmail}
            onChange={(e) => updateConfig('contactEmail', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">联系电话</label>
          <input
            type="text"
            value={config.contactPhone}
            onChange={(e) => updateConfig('contactPhone', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">公司地址</label>
          <input
            type="text"
            value={config.companyAddress}
            onChange={(e) => updateConfig('companyAddress', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      
      <div className="flex justify-end">
        <Button onClick={() => saveConfig('基础')} disabled={loading}>
          <Save className="h-4 w-4 mr-2" />
          保存基础配置
        </Button>
      </div>
    </div>
  );

  // 渲染积分规则配置
  const renderPointsConfig = () => (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-2">注册奖励积分</label>
          <input
            type="number"
            value={config.registerBonus}
            onChange={(e) => updateConfig('registerBonus', parseInt(e.target.value))}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-slate-500 mt-1">新用户注册获得的积分数量</p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">晒单奖励比例 (%)</label>
          <input
            type="number"
            value={config.shareOrderRate}
            onChange={(e) => updateConfig('shareOrderRate', parseInt(e.target.value))}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-slate-500 mt-1">晒单活动积分 = 订单金额 × 比例</p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">国补上云比例 (%)</label>
          <input
            type="number"
            value={config.cloudSubsidyRate}
            onChange={(e) => updateConfig('cloudSubsidyRate', parseInt(e.target.value))}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-slate-500 mt-1">国补活动积分 = 订单金额 × 比例</p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">推荐奖励积分</label>
          <input
            type="number"
            value={config.referralBonus}
            onChange={(e) => updateConfig('referralBonus', parseInt(e.target.value))}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-slate-500 mt-1">推荐新用户注册获得的积分</p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">积分有效期 (天)</label>
          <input
            type="number"
            value={config.pointsExpireDays}
            onChange={(e) => updateConfig('pointsExpireDays', parseInt(e.target.value))}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-slate-500 mt-1">积分过期时间，0表示永不过期</p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">最小兑换积分</label>
          <input
            type="number"
            value={config.minExchangePoints}
            onChange={(e) => updateConfig('minExchangePoints', parseInt(e.target.value))}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-slate-500 mt-1">商品兑换所需的最小积分数量</p>
        </div>
      </div>
      
      <div className="flex justify-end">
        <Button onClick={() => saveConfig('积分规则')} disabled={loading}>
          <Save className="h-4 w-4 mr-2" />
          保存积分配置
        </Button>
      </div>
    </div>
  );

  // 渲染邮件配置
  const renderEmailConfig = () => (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-2">SMTP服务器</label>
          <input
            type="text"
            value={config.smtpHost}
            onChange={(e) => updateConfig('smtpHost', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="smtp.example.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">SMTP端口</label>
          <input
            type="number"
            value={config.smtpPort}
            onChange={(e) => updateConfig('smtpPort', parseInt(e.target.value))}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">SMTP用户名</label>
          <input
            type="text"
            value={config.smtpUser}
            onChange={(e) => updateConfig('smtpUser', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">SMTP密码</label>
          <div className="relative">
            <input
              type={showPasswords ? "text" : "password"}
              value={config.smtpPassword}
              onChange={(e) => updateConfig('smtpPassword', e.target.value)}
              className="w-full px-3 py-2 pr-10 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={() => setShowPasswords(!showPasswords)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2"
            >
              {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">发件人名称</label>
          <input
            type="text"
            value={config.smtpFromName}
            onChange={(e) => updateConfig('smtpFromName', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">发件人邮箱</label>
          <input
            type="email"
            value={config.smtpFromEmail}
            onChange={(e) => updateConfig('smtpFromEmail', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={testEmailConfig} disabled={loading}>
          <Mail className="h-4 w-4 mr-2" />
          测试邮件
        </Button>
        <Button onClick={() => saveConfig('邮件')} disabled={loading}>
          <Save className="h-4 w-4 mr-2" />
          保存邮件配置
        </Button>
      </div>
    </div>
  );

  // 渲染短信配置
  const renderSmsConfig = () => (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-2">短信服务商</label>
          <select
            value={config.smsProvider}
            onChange={(e) => updateConfig('smsProvider', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="aliyun">阿里云短信</option>
            <option value="tencent">腾讯云短信</option>
            <option value="huawei">华为云短信</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">短信签名</label>
          <input
            type="text"
            value={config.smsSignature}
            onChange={(e) => updateConfig('smsSignature', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">API Key</label>
          <div className="relative">
            <input
              type={showPasswords ? "text" : "password"}
              value={config.smsApiKey}
              onChange={(e) => updateConfig('smsApiKey', e.target.value)}
              className="w-full px-3 py-2 pr-10 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={() => setShowPasswords(!showPasswords)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2"
            >
              {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">API Secret</label>
          <div className="relative">
            <input
              type={showPasswords ? "text" : "password"}
              value={config.smsApiSecret}
              onChange={(e) => updateConfig('smsApiSecret', e.target.value)}
              className="w-full px-3 py-2 pr-10 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={() => setShowPasswords(!showPasswords)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2"
            >
              {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
      
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={testSmsConfig} disabled={loading}>
          <MessageSquare className="h-4 w-4 mr-2" />
          测试短信
        </Button>
        <Button onClick={() => saveConfig('短信')} disabled={loading}>
          <Save className="h-4 w-4 mr-2" />
          保存短信配置
        </Button>
      </div>
    </div>
  );

  // 渲染系统设置
  const renderSystemConfig = () => (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-2">维护模式</label>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={config.maintenanceMode}
              onChange={(e) => updateConfig('maintenanceMode', e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-sm">启用维护模式</span>
            {config.maintenanceMode && (
              <Badge variant="destructive">维护中</Badge>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">启用后用户无法访问网站</p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">用户注册</label>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={config.registrationEnabled}
              onChange={(e) => updateConfig('registrationEnabled', e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-sm">允许用户注册</span>
            {!config.registrationEnabled && (
              <Badge variant="secondary">已关闭</Badge>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">关闭后新用户无法注册</p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">最大登录尝试次数</label>
          <input
            type="number"
            value={config.maxLoginAttempts}
            onChange={(e) => updateConfig('maxLoginAttempts', parseInt(e.target.value))}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-slate-500 mt-1">超过次数将锁定账户</p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">会话超时时间 (秒)</label>
          <input
            type="number"
            value={config.sessionTimeout}
            onChange={(e) => updateConfig('sessionTimeout', parseInt(e.target.value))}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-slate-500 mt-1">用户无操作自动退出时间</p>
        </div>
      </div>
      
      <div className="flex justify-end">
        <Button onClick={() => saveConfig('系统')} disabled={loading}>
          <Save className="h-4 w-4 mr-2" />
          保存系统配置
        </Button>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      {/* 统计概览 */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">网站状态</p>
                <p className="text-lg font-bold text-blue-700">
                  {config.maintenanceMode ? '维护中' : '正常运行'}
                </p>
                <p className="text-xs text-slate-500 mt-1">系统运行状态</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Globe className="h-8 w-8 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">注册状态</p>
                <p className="text-lg font-bold text-green-700">
                  {config.registrationEnabled ? '开放' : '关闭'}
                </p>
                <p className="text-xs text-slate-500 mt-1">用户注册状态</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <Settings className="h-8 w-8 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-amber-600 font-medium">注册奖励</p>
                <p className="text-lg font-bold text-amber-700">{config.registerBonus}</p>
                <p className="text-xs text-slate-500 mt-1">新用户积分奖励</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-full">
                <Coins className="h-8 w-8 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">会话超时</p>
                <p className="text-lg font-bold text-purple-700">{Math.floor(config.sessionTimeout / 60)}分钟</p>
                <p className="text-xs text-slate-500 mt-1">用户会话时长</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <RefreshCw className="h-8 w-8 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 配置管理 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            系统配置管理
          </CardTitle>
          <CardDescription>管理系统基础配置、积分规则、邮件短信等设置</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex border-b border-slate-200 mb-6">
            {[
              { key: 'basic', label: '基础配置', icon: Globe },
              { key: 'points', label: '积分规则', icon: Coins },
              { key: 'email', label: '邮件配置', icon: Mail },
              { key: 'sms', label: '短信配置', icon: MessageSquare },
              { key: 'system', label: '系统设置', icon: Settings }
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

          {activeTab === 'basic' && renderBasicConfig()}
          {activeTab === 'points' && renderPointsConfig()}
          {activeTab === 'email' && renderEmailConfig()}
          {activeTab === 'sms' && renderSmsConfig()}
          {activeTab === 'system' && renderSystemConfig()}
        </CardContent>
      </Card>
    </div>
  );
}
