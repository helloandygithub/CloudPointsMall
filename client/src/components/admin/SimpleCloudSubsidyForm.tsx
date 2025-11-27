import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { X, Calendar } from "lucide-react";

interface SimpleCloudSubsidyActivity {
  title: string;
  cloudProvider: string;
  serviceType: string;
  deadline: string;
  subsidyRateMin: number;
  subsidyRateMax: number;
  maxSubsidyAmount: number;
  description: string;
  status: 'draft' | 'active' | 'ended';
}

interface SimpleCloudSubsidyFormProps {
  onSubmit: (activity: SimpleCloudSubsidyActivity) => Promise<void>;
  onCancel: () => void;
  initialData?: Partial<SimpleCloudSubsidyActivity>;
  isEditing?: boolean;
}

export function SimpleCloudSubsidyForm({ 
  onSubmit, 
  onCancel, 
  initialData, 
  isEditing = false 
}: SimpleCloudSubsidyFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState<SimpleCloudSubsidyActivity>({
    title: initialData?.title || '腾讯云国补上云活动',
    cloudProvider: initialData?.cloudProvider || '腾讯云',
    serviceType: initialData?.serviceType || '云服务器',
    deadline: initialData?.deadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
    subsidyRateMin: initialData?.subsidyRateMin || 20,
    subsidyRateMax: initialData?.subsidyRateMax || 40,
    maxSubsidyAmount: initialData?.maxSubsidyAmount || 300000,
    description: initialData?.description || '通过专属链接购买腾讯云产品，享受政府补贴优惠',
    status: initialData?.status || 'active'
  });

  // 云服务商选项
  const cloudProviders = [
    '腾讯云',
    '阿里云',
    '华为云',
    '百度云',
    '京东云',
    '天翼云',
    'UCloud',
    '金山云'
  ];

  // 服务类型选项
  const serviceTypes = [
    '云服务器',
    '云数据库',
    '对象存储',
    '内容分发网络',
    '负载均衡',
    '云安全',
    '人工智能',
    '大数据分析'
  ];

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

    if (formData.subsidyRateMin <= 0 || formData.subsidyRateMin > 100 || 
        formData.subsidyRateMax <= 0 || formData.subsidyRateMax > 100) {
      toast({
        title: "验证失败",
        description: "补贴比例必须在1-100%之间",
        variant: "destructive",
      });
      return;
    }

    if (formData.subsidyRateMin > formData.subsidyRateMax) {
      toast({
        title: "验证失败",
        description: "最小补贴比例不能大于最大补贴比例",
        variant: "destructive",
      });
      return;
    }

    if (formData.maxSubsidyAmount <= 0) {
      toast({
        title: "验证失败",
        description: "最大补贴金额必须大于0",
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
      <div className="bg-white rounded-lg max-w-md w-full mx-4">
        {/* 标题栏 */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">创建国补上云活动</h2>
          <Button size="sm" variant="ghost" onClick={onCancel}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* 表单内容 */}
        <div className="p-4 space-y-4">
          {/* 活动标题 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              活动标题
            </label>
            <input 
              type="text" 
              value={formData.title}
              onChange={(e) => setFormData(prev => ({...prev, title: e.target.value}))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="请输入活动标题"
            />
          </div>

          {/* 云服务商和服务类型 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                云服务商
              </label>
              <select 
                value={formData.cloudProvider}
                onChange={(e) => setFormData(prev => ({...prev, cloudProvider: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {cloudProviders.map(provider => (
                  <option key={provider} value={provider}>{provider}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                服务类型
              </label>
              <select 
                value={formData.serviceType}
                onChange={(e) => setFormData(prev => ({...prev, serviceType: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {serviceTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>

          {/* 申请截止时间 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              申请截止时间
            </label>
            <div className="relative">
              <input 
                type="datetime-local" 
                value={formData.deadline}
                onChange={(e) => setFormData(prev => ({...prev, deadline: e.target.value}))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* 补贴比例区间 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              补贴比例区间(%)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <input 
                  type="number" 
                  min="1" 
                  max="100"
                  value={formData.subsidyRateMin}
                  onChange={(e) => setFormData(prev => ({...prev, subsidyRateMin: parseInt(e.target.value) || 0}))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="最小比例"
                />
                <p className="text-xs text-gray-500 mt-1">最小比例</p>
              </div>
              <div>
                <input 
                  type="number" 
                  min="1" 
                  max="100"
                  value={formData.subsidyRateMax}
                  onChange={(e) => setFormData(prev => ({...prev, subsidyRateMax: parseInt(e.target.value) || 0}))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="最大比例"
                />
                <p className="text-xs text-gray-500 mt-1">最大比例</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              补贴比例范围：{formData.subsidyRateMin}% - {formData.subsidyRateMax}%
            </p>
          </div>

          {/* 最大补贴金额 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              最大补贴金额(元)
            </label>
            <input 
              type="number" 
              min="1"
              value={formData.maxSubsidyAmount}
              onChange={(e) => setFormData(prev => ({...prev, maxSubsidyAmount: parseInt(e.target.value) || 0}))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="300000"
            />
          </div>

          {/* 活动描述 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              活动描述
            </label>
            <textarea 
              value={formData.description}
              onChange={(e) => setFormData(prev => ({...prev, description: e.target.value}))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-20 resize-none"
              placeholder="请输入活动描述"
            />
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="flex gap-3 p-4 border-t">
          <Button 
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white"
          >
            {loading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>}
            创建活动
          </Button>
          <Button 
            variant="outline" 
            onClick={onCancel}
            disabled={loading}
            className="flex-1"
          >
            取消
          </Button>
        </div>
      </div>
    </div>
  );
}
