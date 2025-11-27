import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  Layout,
  Eye,
  Edit,
  Copy,
  Trash2,
  Plus,
  Save,
  Undo,
  Redo,
  Settings,
  Image,
  Type,
  Square
} from "lucide-react";

interface PageTemplate {
  id: string;
  name: string;
  description: string;
  type: 'landing' | 'product' | 'activity' | 'custom';
  status: 'draft' | 'published' | 'archived';
  thumbnail: string;
  components: PageComponent[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

interface PageComponent {
  id: string;
  type: 'text' | 'image' | 'button' | 'banner' | 'product_list' | 'form';
  name: string;
  config: {
    content?: string;
    src?: string;
    alt?: string;
    href?: string;
    style?: {
      fontSize?: string;
      color?: string;
      backgroundColor?: string;
      padding?: string;
      margin?: string;
    };
  };
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export function PageEditorManagement() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'templates' | 'editor' | 'components'>('templates');
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<PageTemplate | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const [templates, setTemplates] = useState<PageTemplate[]>([
    {
      id: '1',
      name: '首页模板',
      description: '网站首页展示模板，包含轮播图、产品展示等',
      type: 'landing',
      status: 'published',
      thumbnail: '/templates/homepage.jpg',
      components: [
        {
          id: 'banner1',
          type: 'banner',
          name: '主横幅',
          config: {
            src: '/images/banner1.jpg',
            alt: '主横幅',
            href: '/products'
          },
          position: { x: 0, y: 0, width: 100, height: 300 }
        },
        {
          id: 'text1',
          type: 'text',
          name: '标题文本',
          config: {
            content: '欢迎来到CloudPointsMall',
            style: {
              fontSize: '32px',
              color: '#333',
              padding: '20px'
            }
          },
          position: { x: 0, y: 300, width: 100, height: 80 }
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: '管理员'
    },
    {
      id: '2',
      name: '产品详情页',
      description: '商品详情展示页面模板',
      type: 'product',
      status: 'draft',
      thumbnail: '/templates/product.jpg',
      components: [],
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 3600000).toISOString(),
      createdBy: '设计师'
    },
    {
      id: '3',
      name: '活动页面',
      description: '营销活动专用页面模板',
      type: 'activity',
      status: 'published',
      thumbnail: '/templates/activity.jpg',
      components: [],
      createdAt: new Date(Date.now() - 172800000).toISOString(),
      updatedAt: new Date(Date.now() - 7200000).toISOString(),
      createdBy: '运营'
    }
  ]);

  const [componentLibrary] = useState([
    { type: 'text', name: '文本组件', icon: Type, description: '添加文本内容' },
    { type: 'image', name: '图片组件', icon: Image, description: '添加图片' },
    { type: 'button', name: '按钮组件', icon: Square, description: '添加交互按钮' },
    { type: 'banner', name: '横幅组件', icon: Layout, description: '添加横幅广告' },
    { type: 'product_list', name: '商品列表', icon: Layout, description: '显示商品列表' },
    { type: 'form', name: '表单组件', icon: FileText, description: '添加表单' }
  ]);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      // 这里会调用真实的API获取模板数据
    } catch (error) {
      toast({
        title: "加载失败",
        description: "无法加载页面模板",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateAction = (templateId: string, action: 'edit' | 'copy' | 'delete' | 'publish') => {
    switch (action) {
      case 'edit':
        const template = templates.find(t => t.id === templateId);
        if (template) {
          setSelectedTemplate(template);
          setIsEditing(true);
          setActiveTab('editor');
        }
        break;
      case 'copy':
        const templateToCopy = templates.find(t => t.id === templateId);
        if (templateToCopy) {
          const newTemplate = {
            ...templateToCopy,
            id: Date.now().toString(),
            name: `${templateToCopy.name} - 副本`,
            status: 'draft' as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          setTemplates(prev => [...prev, newTemplate]);
        }
        break;
      case 'delete':
        setTemplates(prev => prev.filter(t => t.id !== templateId));
        break;
      case 'publish':
        setTemplates(prev => prev.map(t => 
          t.id === templateId 
            ? { ...t, status: 'published', updatedAt: new Date().toISOString() }
            : t
        ));
        break;
    }
    
    toast({
      title: "操作成功",
      description: `模板${action === 'edit' ? '编辑' : action === 'copy' ? '复制' : action === 'delete' ? '删除' : '发布'}成功`,
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      draft: { variant: 'secondary' as const, label: '草稿' },
      published: { variant: 'default' as const, label: '已发布' },
      archived: { variant: 'outline' as const, label: '已归档' }
    };
    const config = statusConfig[status as keyof typeof statusConfig];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getTypeLabel = (type: string) => {
    const typeMap = {
      landing: '落地页',
      product: '产品页',
      activity: '活动页',
      custom: '自定义'
    };
    return typeMap[type as keyof typeof typeMap] || type;
  };

  // 渲染模板列表
  const renderTemplates = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">页面模板</h3>
          <p className="text-sm text-slate-600">管理和编辑页面模板</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          创建模板
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {templates.map((template) => (
          <Card key={template.id} className="overflow-hidden">
            <div className="aspect-video bg-slate-100 flex items-center justify-center">
              <Layout className="h-12 w-12 text-slate-400" />
            </div>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="font-medium">{template.name}</h4>
                  <p className="text-sm text-slate-600 mb-2">{template.description}</p>
                </div>
                {getStatusBadge(template.status)}
              </div>
              
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                <Badge variant="outline">{getTypeLabel(template.type)}</Badge>
                <span>•</span>
                <span>{template.components.length} 个组件</span>
              </div>
              
              <div className="flex items-center gap-1">
                <Button 
                  size="sm" 
                  variant="ghost"
                  onClick={() => handleTemplateAction(template.id, 'edit')}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="ghost">
                  <Eye className="h-4 w-4" />
                </Button>
                <Button 
                  size="sm" 
                  variant="ghost"
                  onClick={() => handleTemplateAction(template.id, 'copy')}
                >
                  <Copy className="h-4 w-4" />
                </Button>
                {template.status === 'draft' && (
                  <Button 
                    size="sm" 
                    variant="ghost"
                    className="text-green-600"
                    onClick={() => handleTemplateAction(template.id, 'publish')}
                  >
                    发布
                  </Button>
                )}
                <Button 
                  size="sm" 
                  variant="ghost"
                  className="text-red-600"
                  onClick={() => handleTemplateAction(template.id, 'delete')}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="text-xs text-slate-500 mt-2">
                <p>创建: {new Date(template.createdAt).toLocaleDateString()}</p>
                <p>更新: {new Date(template.updatedAt).toLocaleDateString()}</p>
                <p>创建者: {template.createdBy}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  // 渲染页面编辑器
  const renderEditor = () => (
    <div className="space-y-6">
      {selectedTemplate ? (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">编辑: {selectedTemplate.name}</h3>
              <p className="text-sm text-slate-600">可视化页面编辑器</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Undo className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <Redo className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <Eye className="h-4 w-4" />
                预览
              </Button>
              <Button size="sm" className="gap-2">
                <Save className="h-4 w-4" />
                保存
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-6 h-96">
            {/* 组件库 */}
            <div className="col-span-3 border rounded-lg p-4">
              <h4 className="font-medium mb-3">组件库</h4>
              <div className="space-y-2">
                {componentLibrary.map((component) => {
                  const Icon = component.icon;
                  return (
                    <div
                      key={component.type}
                      className="flex items-center gap-2 p-2 border rounded cursor-pointer hover:bg-slate-50"
                      draggable
                    >
                      <Icon className="h-4 w-4" />
                      <div>
                        <p className="text-sm font-medium">{component.name}</p>
                        <p className="text-xs text-slate-500">{component.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 画布区域 */}
            <div className="col-span-6 border rounded-lg bg-white relative overflow-auto">
              <div className="absolute inset-0 p-4">
                <div className="w-full h-full border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <Layout className="h-12 w-12 text-slate-400 mx-auto mb-2" />
                    <p className="text-slate-500">拖拽组件到此处开始设计</p>
                    <p className="text-xs text-slate-400 mt-1">当前模板有 {selectedTemplate.components.length} 个组件</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 属性面板 */}
            <div className="col-span-3 border rounded-lg p-4">
              <h4 className="font-medium mb-3">属性设置</h4>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">页面标题</label>
                  <input 
                    type="text" 
                    value={selectedTemplate.name}
                    className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                    onChange={(e) => setSelectedTemplate(prev => prev ? {...prev, name: e.target.value} : null)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">页面描述</label>
                  <textarea 
                    value={selectedTemplate.description}
                    className="w-full mt-1 px-3 py-2 border rounded-lg text-sm h-20"
                    onChange={(e) => setSelectedTemplate(prev => prev ? {...prev, description: e.target.value} : null)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">页面类型</label>
                  <select 
                    value={selectedTemplate.type}
                    className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                    onChange={(e) => setSelectedTemplate(prev => prev ? {...prev, type: e.target.value as any} : null)}
                  >
                    <option value="landing">落地页</option>
                    <option value="product">产品页</option>
                    <option value="activity">活动页</option>
                    <option value="custom">自定义</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-12">
          <Layout className="h-16 w-16 text-slate-400 mx-auto mb-4" />
          <p className="text-slate-500">请先选择一个模板进行编辑</p>
          <Button 
            className="mt-4"
            onClick={() => setActiveTab('templates')}
          >
            返回模板列表
          </Button>
        </div>
      )}
    </div>
  );

  // 渲染组件库
  const renderComponents = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">组件库</h3>
        <p className="text-sm text-slate-600">可用的页面组件</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {componentLibrary.map((component) => {
          const Icon = component.icon;
          return (
            <Card key={component.type} className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Icon className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-medium">{component.name}</h4>
                  <p className="text-sm text-slate-600">{component.description}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1">
                  预览
                </Button>
                <Button size="sm" variant="outline">
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );

  useEffect(() => {
    loadTemplates();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载页面编辑器中...</p>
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
            <FileText className="h-5 w-5" />
            页面编辑器
          </CardTitle>
          <CardDescription>可视化页面编辑和模板管理</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex border-b border-slate-200 mb-6">
            {[
              { key: 'templates', label: '模板管理', icon: Layout },
              { key: 'editor', label: '页面编辑', icon: Edit },
              { key: 'components', label: '组件库', icon: Square }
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

          {activeTab === 'templates' && renderTemplates()}
          {activeTab === 'editor' && renderEditor()}
          {activeTab === 'components' && renderComponents()}
        </CardContent>
      </Card>
    </div>
  );
}
