import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Cloud,
  Plus,
  Trash2,
  Upload,
  Link,
  Percent,
  Settings,
  CheckCircle,
  X
} from "lucide-react";

interface CloudProduct {
  id: string;
  name: string;
  icon: string;
  category: string;
  description?: string;
}

interface CloudSubsidyActivity {
  title: string;
  description: string;
  subsidyRate: number; // 补贴比例 (%)
  purchaseLink: string; // 专属购买链接
  status: 'draft' | 'active' | 'ended';
  startDate: string;
  endDate: string;
  supportedProducts: CloudProduct[];
  applicationRequirements: string[]; // 申请条件
  approvalProcess: string[]; // 审核流程
  contactInfo: string; // 联系方式
  displayOrder: number;
  maxBudget?: number; // 最大预算
  maxParticipants?: number; // 最大参与人数
}

interface CloudSubsidyActivityFormProps {
  onSubmit: (activity: CloudSubsidyActivity) => Promise<void>;
  onCancel: () => void;
  initialData?: Partial<CloudSubsidyActivity>;
  isEditing?: boolean;
}

// 预设的云产品选项
const PRESET_CLOUD_PRODUCTS: CloudProduct[] = [
  { id: 'cvm', name: '云服务器CVM', icon: '🖥️', category: '计算' },
  { id: 'cdb', name: '云数据库MySQL', icon: '🗄️', category: '数据库' },
  { id: 'cos', name: '对象存储COS', icon: '📦', category: '存储' },
  { id: 'cdn', name: '内容分发网络CDN', icon: '🌐', category: '网络' },
  { id: 'clb', name: '负载均衡CLB', icon: '⚖️', category: '网络' },
  { id: 'vpc', name: '私有网络VPC', icon: '🔒', category: '网络' },
  { id: 'cam', name: '访问管理CAM', icon: '👤', category: '安全' },
  { id: 'ssl', name: 'SSL证书', icon: '🔐', category: '安全' },
  { id: 'monitor', name: '云监控', icon: '📊', category: '监控' },
  { id: 'log', name: '日志服务CLS', icon: '📝', category: '监控' },
  { id: 'scf', name: '云函数SCF', icon: '⚡', category: '计算' },
  { id: 'apigateway', name: 'API网关', icon: '🚪', category: '中间件' },
  { id: 'redis', name: '云数据库Redis', icon: '🔴', category: '数据库' },
  { id: 'mongodb', name: '云数据库MongoDB', icon: '🍃', category: '数据库' },
  { id: 'ai', name: '人工智能AI', icon: '🤖', category: 'AI' },
  { id: 'iot', name: '物联网IoT', icon: '🌐', category: 'IoT' }
];

export function CloudSubsidyActivityForm({ 
  onSubmit, 
  onCancel, 
  initialData, 
  isEditing = false 
}: CloudSubsidyActivityFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState<CloudSubsidyActivity>({
    title: initialData?.title || '腾讯云国补上云活动',
    description: initialData?.description || '通过国补专属链接购买腾讯云产品，享受政府补贴优惠',
    subsidyRate: initialData?.subsidyRate || 20,
    purchaseLink: initialData?.purchaseLink || '',
    status: initialData?.status || 'draft',
    startDate: initialData?.startDate || new Date().toISOString().split('T')[0],
    endDate: initialData?.endDate || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    supportedProducts: initialData?.supportedProducts || [],
    applicationRequirements: initialData?.applicationRequirements || [
      '企业用户或个人开发者',
      '首次购买腾讯云产品',
      '订单金额满足最低要求'
    ],
    approvalProcess: initialData?.approvalProcess || [
      '提交订单号和购买凭证',
      '系统自动验证订单信息',
      '人工审核申请资料',
      '审核通过后发放补贴'
    ],
    contactInfo: initialData?.contactInfo || '客服电话：400-123-4567',
    displayOrder: initialData?.displayOrder || 1,
    maxBudget: initialData?.maxBudget,
    maxParticipants: initialData?.maxParticipants
  });

  // 添加云产品
  const addCloudProduct = (product: CloudProduct) => {
    if (!formData.supportedProducts.find(p => p.id === product.id)) {
      setFormData(prev => ({
        ...prev,
        supportedProducts: [...prev.supportedProducts, product]
      }));
    }
  };

  // 移除云产品
  const removeCloudProduct = (productId: string) => {
    setFormData(prev => ({
      ...prev,
      supportedProducts: prev.supportedProducts.filter(p => p.id !== productId)
    }));
  };

  // 添加申请条件
  const addRequirement = () => {
    setFormData(prev => ({
      ...prev,
      applicationRequirements: [...prev.applicationRequirements, '']
    }));
  };

  // 更新申请条件
  const updateRequirement = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      applicationRequirements: prev.applicationRequirements.map((req, i) => 
        i === index ? value : req
      )
    }));
  };

  // 删除申请条件
  const removeRequirement = (index: number) => {
    setFormData(prev => ({
      ...prev,
      applicationRequirements: prev.applicationRequirements.filter((_, i) => i !== index)
    }));
  };

  // 添加审核流程
  const addApprovalStep = () => {
    setFormData(prev => ({
      ...prev,
      approvalProcess: [...prev.approvalProcess, '']
    }));
  };

  // 更新审核流程
  const updateApprovalStep = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      approvalProcess: prev.approvalProcess.map((step, i) => 
        i === index ? value : step
      )
    }));
  };

  // 删除审核流程
  const removeApprovalStep = (index: number) => {
    setFormData(prev => ({
      ...prev,
      approvalProcess: prev.approvalProcess.filter((_, i) => i !== index)
    }));
  };

  // 填充测试数据
  const fillTestData = () => {
    setFormData(prev => ({
      ...prev,
      title: '腾讯云国补上云活动',
      description: '通过国补专属链接购买腾讯云产品，享受政府补贴优惠。支持多种云产品，补贴比例高达20%。',
      subsidyRate: 20,
      purchaseLink: 'https://cloud.tencent.com/act/subsidy?channel=gov',
      supportedProducts: PRESET_CLOUD_PRODUCTS.slice(0, 8),
      maxBudget: 1000000,
      maxParticipants: 500
    }));
    
    toast({
      title: "测试数据已填充",
      description: "已自动填入示例数据，您可以进行修改",
    });
  };

  // 提交表单
  const handleSubmit = async () => {
    // 表单验证
    if (!formData.title.trim()) {
      toast({
        title: "验证失败",
        description: "请输入活动标题",
        variant: "destructive",
      });
      return;
    }

    if (!formData.description.trim()) {
      toast({
        title: "验证失败", 
        description: "请输入活动描述",
        variant: "destructive",
      });
      return;
    }

    if (formData.subsidyRate <= 0 || formData.subsidyRate > 100) {
      toast({
        title: "验证失败",
        description: "补贴比例必须在1-100%之间",
        variant: "destructive",
      });
      return;
    }

    if (!formData.purchaseLink.trim()) {
      toast({
        title: "验证失败",
        description: "请输入专属购买链接",
        variant: "destructive",
      });
      return;
    }

    if (formData.supportedProducts.length === 0) {
      toast({
        title: "验证失败",
        description: "请至少选择一个支持的云产品",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
      toast({
        title: isEditing ? "更新成功" : "创建成功",
        description: `国补上云活动"${formData.title}"已${isEditing ? '更新' : '创建'}`,
      });
    } catch (error: any) {
      toast({
        title: isEditing ? "更新失败" : "创建失败",
        description: error.message || "操作失败，请重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Cloud className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl font-semibold">
              {isEditing ? '编辑' : '创建'}国补上云活动
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={fillTestData}>
              填充测试数据
            </Button>
            <Button size="sm" variant="ghost" onClick={onCancel}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* 基础信息 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                基础信息
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">活动标题 *</label>
                  <input 
                    type="text" 
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({...prev, title: e.target.value}))}
                    className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="请输入活动标题"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                    <Percent className="h-4 w-4" />
                    补贴比例 (%) *
                  </label>
                  <input 
                    type="number" 
                    min="1" 
                    max="100"
                    value={formData.subsidyRate}
                    onChange={(e) => setFormData(prev => ({...prev, subsidyRate: parseInt(e.target.value) || 0}))}
                    className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="补贴比例"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">活动描述 *</label>
                <textarea 
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({...prev, description: e.target.value}))}
                  className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-20"
                  placeholder="请输入活动描述"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <Link className="h-4 w-4" />
                  专属购买链接 *
                </label>
                <input 
                  type="url" 
                  value={formData.purchaseLink}
                  onChange={(e) => setFormData(prev => ({...prev, purchaseLink: e.target.value}))}
                  className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://cloud.tencent.com/act/subsidy?channel=gov"
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">活动状态</label>
                  <select 
                    value={formData.status}
                    onChange={(e) => setFormData(prev => ({...prev, status: e.target.value as any}))}
                    className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="draft">草稿</option>
                    <option value="active">进行中</option>
                    <option value="ended">已结束</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">开始日期</label>
                  <input 
                    type="date" 
                    value={formData.startDate}
                    onChange={(e) => setFormData(prev => ({...prev, startDate: e.target.value}))}
                    className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">结束日期</label>
                  <input 
                    type="date" 
                    value={formData.endDate}
                    onChange={(e) => setFormData(prev => ({...prev, endDate: e.target.value}))}
                    className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">最大预算 (元)</label>
                  <input 
                    type="number" 
                    value={formData.maxBudget || ''}
                    onChange={(e) => setFormData(prev => ({...prev, maxBudget: e.target.value ? parseInt(e.target.value) : undefined}))}
                    className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="不限制请留空"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">最大参与人数</label>
                  <input 
                    type="number" 
                    value={formData.maxParticipants || ''}
                    onChange={(e) => setFormData(prev => ({...prev, maxParticipants: e.target.value ? parseInt(e.target.value) : undefined}))}
                    className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="不限制请留空"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 支持的云产品 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cloud className="h-5 w-5" />
                支持的云产品 *
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 已选择的产品 */}
              {formData.supportedProducts.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">已选择的产品:</p>
                  <div className="flex flex-wrap gap-2">
                    {formData.supportedProducts.map((product) => (
                      <Badge 
                        key={product.id} 
                        variant="secondary" 
                        className="flex items-center gap-1 px-3 py-1"
                      >
                        <span>{product.icon}</span>
                        <span>{product.name}</span>
                        <button
                          onClick={() => removeCloudProduct(product.id)}
                          className="ml-1 text-gray-500 hover:text-red-500"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* 产品选择器 */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">选择云产品:</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto border rounded-lg p-3">
                  {PRESET_CLOUD_PRODUCTS.map((product) => {
                    const isSelected = formData.supportedProducts.find(p => p.id === product.id);
                    return (
                      <button
                        key={product.id}
                        onClick={() => isSelected ? removeCloudProduct(product.id) : addCloudProduct(product)}
                        className={`p-2 rounded-lg border text-sm flex items-center gap-2 transition-colors ${
                          isSelected 
                            ? 'bg-blue-50 border-blue-300 text-blue-700' 
                            : 'bg-white border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <span>{product.icon}</span>
                        <span className="text-xs">{product.name}</span>
                        {isSelected && <CheckCircle className="h-3 w-3 text-blue-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 申请条件 */}
          <Card>
            <CardHeader>
              <CardTitle>申请条件</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {formData.applicationRequirements.map((requirement, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input 
                    type="text" 
                    value={requirement}
                    onChange={(e) => updateRequirement(index, e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={`申请条件 ${index + 1}`}
                  />
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => removeRequirement(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button 
                size="sm" 
                variant="outline"
                onClick={addRequirement}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                添加申请条件
              </Button>
            </CardContent>
          </Card>

          {/* 审核流程 */}
          <Card>
            <CardHeader>
              <CardTitle>审核流程</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {formData.approvalProcess.map((step, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="flex items-center justify-center w-6 h-6 bg-blue-100 text-blue-600 rounded-full text-xs font-medium">
                    {index + 1}
                  </div>
                  <input 
                    type="text" 
                    value={step}
                    onChange={(e) => updateApprovalStep(index, e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={`审核步骤 ${index + 1}`}
                  />
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => removeApprovalStep(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button 
                size="sm" 
                variant="outline"
                onClick={addApprovalStep}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                添加审核步骤
              </Button>
            </CardContent>
          </Card>

          {/* 联系信息 */}
          <Card>
            <CardHeader>
              <CardTitle>联系信息</CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <label className="text-sm font-medium text-gray-700">客服联系方式</label>
                <input 
                  type="text" 
                  value={formData.contactInfo}
                  onChange={(e) => setFormData(prev => ({...prev, contactInfo: e.target.value}))}
                  className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="客服电话：400-123-4567"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 底部操作栏 */}
        <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex items-center justify-end gap-3">
          <Button 
            variant="outline" 
            onClick={onCancel}
            disabled={loading}
          >
            取消
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={loading}
            className="gap-2"
          >
            {loading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
            {isEditing ? '更新活动' : '创建活动'}
          </Button>
        </div>
      </div>
    </div>
  );
}
