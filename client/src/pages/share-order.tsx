import React, { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Upload, Check, Loader2, Receipt, Link as LinkIcon, Trash2, LogIn, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { createShareOrderApplicationAPI } from "@/lib/shareOrderApi";
import { useAuth } from "@/hooks/useAuth";

const applicationSchema = z.object({
  merchant_name: z.string().min(1, "请输入商户名称"),
  amount: z.number().min(0, "消费金额不能为负数").optional(),
  notes: z.string().optional(),
});

export default function ShareOrder() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const { isLoggedIn, user, loading } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const uploadAreaRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // 简化为只有晒单功能

  // Handle file preview url creation and cleanup
  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    let url: string | null = null;
    if (file.type.startsWith("image/")) {
      url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }

    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [file]);

  // Handle global paste event for convenience when the tab is active
  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      if (!file) {
        handlePaste(e);
      }
    };
    window.addEventListener("paste", handleGlobalPaste);
    return () => window.removeEventListener("paste", handleGlobalPaste);
  }, [file]);

  const form = useForm<z.infer<typeof applicationSchema>>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      merchant_name: "",
      amount: undefined,
      notes: "",
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type.startsWith("image/") || droppedFile.type === "application/pdf") {
        setFile(droppedFile);
      } else {
        toast({
          title: "文件格式错误",
          description: "仅支持图片或PDF文件",
          variant: "destructive",
        });
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent | ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (items) {
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            setFile(blob);
            toast({
              title: "截图已粘贴",
              description: "已成功读取剪贴板中的图片",
            });
          }
          break;
        }
      }
    }
  };

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation(); 
    e.preventDefault();
    setFile(null);
  };

  const onSubmit = async (values: z.infer<typeof applicationSchema>) => {
    // 检查登录状态
    if (!isLoggedIn || !user) {
      toast({
        title: "请先登录",
        description: "您需要登录后才能提交晒单申请",
        variant: "destructive",
      });
      setLocation("/auth?mode=login");
      return;
    }

    if (!file) {
      toast({
        title: "未上传凭证",
        description: "请上传购物小票或截图",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    
    try {
      // 创建FormData对象
      const formData = new FormData();
      formData.append('merchant_name', values.merchant_name);
      if (values.amount) formData.append('amount', values.amount.toString());
      if (values.notes) formData.append('notes', values.notes);
      formData.append('proof_image', file);
      
      // 添加用户信息
      console.log('🔍 User data:', user);
      formData.append('user_id', user.userId);
      formData.append('user_name', user.name);
      formData.append('user_phone', user.phone);
      
      // 调试：打印FormData内容
      console.log('📤 FormData contents:');
      for (let [key, value] of formData.entries()) {
        console.log(key, value);
      }
      
      await createShareOrderApplicationAPI(formData);
      
      toast({
        title: "提交成功!",
        description: "后台人工审核通过后，积分将自动核发到您的账户。",
      });
      
      // 重置表单
      form.reset();
      setFile(null);
      setPreviewUrl(null);
      
    } catch (error: any) {
      console.error('提交晒单申请失败:', error);
      toast({
        title: "提交失败",
        description: error.message || "提交晒单申请时发生错误，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  // 如果正在加载，显示加载状态
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 pt-24 pb-12">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 如果未登录，显示登录提示
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-50 pt-24 pb-12">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h1 className="font-heading font-bold text-4xl text-slate-900 mb-4">
                 晒单领积分
              </h1>
              <p className="text-slate-600 text-lg">
                上传您的日常消费小票，轻松赚取积分奖励。
              </p>
            </div>

            <Card className="border-0 shadow-xl">
              <CardContent className="p-12 text-center">
                <div className="mb-6">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <LogIn className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">需要登录</h3>
                  <p className="text-slate-600 mb-6">
                    您需要登录后才能提交晒单申请，这样我们才能将积分奖励发放到您的账户。
                  </p>
                </div>
                
                <div className="space-y-3">
                  <Button 
                    onClick={() => setLocation("/auth?mode=login")}
                    className="w-full"
                    size="lg"
                  >
                    <LogIn className="h-4 w-4 mr-2" />
                    立即登录
                  </Button>
                  <Button 
                    onClick={() => setLocation("/auth?mode=register")}
                    variant="outline"
                    className="w-full"
                    size="lg"
                  >
                    还没有账户？立即注册
                  </Button>
                </div>

                <div className="mt-8 p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div className="text-left">
                      <p className="text-sm font-medium text-blue-900 mb-1">为什么需要登录？</p>
                      <ul className="text-sm text-blue-700 space-y-1">
                        <li>• 确保积分奖励能准确发放到您的账户</li>
                        <li>• 方便您查看申请历史和审核状态</li>
                        <li>• 保护您的个人信息和申请记录</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-12">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="font-heading font-bold text-4xl text-slate-900 mb-4">
               晒单领积分
            </h1>
            <p className="text-slate-600 text-lg">
              上传您的日常消费小票，轻松赚取积分奖励。
            </p>
            <div className="mt-4 p-3 bg-green-50 rounded-lg inline-block">
              <p className="text-sm text-green-700">
                欢迎回来，{user?.name}！当前积分余额：<span className="font-semibold">{user?.pointBalance}</span>
              </p>
            </div>
          </div>

          <div className="flex justify-center gap-4 mb-8">
            <Button 
              variant="default"
              className="rounded-full px-8 gap-2"
            >
              <Receipt className="h-4 w-4" />
              晒单截图
            </Button>
          </div>

          <Card className="border-0 shadow-xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-primary to-purple-500" />
            <CardHeader>
              <CardTitle>上传消费凭证</CardTitle>
              <CardDescription>
                请上传清晰的购物小票或订单截图，需包含商户名、日期和金额。
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="merchant_name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>厂商名称</FormLabel>
                          <FormControl>
                            <Input placeholder="例如：沃尔玛、星巴克" {...field} className="h-12" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="amount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>消费金额（可选）</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="例如：99.90" 
                              {...field} 
                              className="h-12"
                              value={field.value || ''}
                              onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>备注（可选）</FormLabel>
                        <FormControl>
                          <Input placeholder="补充说明..." {...field} className="h-12" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div 
                    ref={uploadAreaRef}
                    className={cn(
                      "border-2 border-dashed rounded-2xl text-center transition-all cursor-pointer relative group overflow-hidden",
                      isDragging 
                        ? "border-primary bg-primary/10 scale-[1.02]" 
                        : "border-slate-200 hover:bg-slate-50 hover:border-primary/50",
                      file ? "p-0 border-solid border-slate-200" : "p-8"
                    )}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    
                    {file ? (
                      <div className="relative">
                        {file.type.startsWith('image/') ? (
                          <img 
                            src={previewUrl || ''} 
                            alt="Preview" 
                            className="w-full h-64 object-cover"
                          />
                        ) : (
                          <div className="h-64 flex items-center justify-center bg-slate-100">
                            <div className="text-center">
                              <Receipt className="w-16 h-16 text-slate-400 mx-auto mb-2" />
                              <p className="text-slate-600 font-medium">{file.name}</p>
                              <p className="text-slate-400 text-sm">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                          </div>
                        )}
                        
                        <div className="absolute top-2 right-2 flex gap-2">
                           <Button 
                             size="sm" 
                             variant="destructive" 
                             className="h-8 w-8 p-0 rounded-full bg-red-500/90 hover:bg-red-600"
                             onClick={(e) => {
                               e.stopPropagation();
                               setFile(null);
                               setPreviewUrl(null);
                             }}
                           >
                             <Trash2 className="w-4 h-4" />
                           </Button>
                         </div>
                         
                         <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white p-2 text-xs text-center backdrop-blur-sm">
                           点击或拖拽可更换文件
                         </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-4 group-hover:scale-105 transition-transform duration-300 pointer-events-none">
                        <div className={cn(
                          "w-16 h-16 rounded-full flex items-center justify-center transition-colors",
                          isDragging ? "bg-primary/20" : "bg-blue-50"
                        )}>
                          <Upload className={cn(
                            "w-8 h-8 transition-colors",
                            isDragging ? "text-primary" : "text-primary/80"
                          )} />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900 text-lg">点击、拖拽或粘贴上传</p>
                          <p className="text-sm text-slate-500">支持 JPG, PNG, PDF，最大 5MB</p>
                          <p className="text-xs text-slate-400 mt-1">(Ctrl+V 可直接粘贴截图)</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <Button type="submit" className="w-full h-14 text-lg rounded-xl shadow-lg shadow-primary/20" disabled={isUploading}>
                    {isUploading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        提交中...
                      </>
                    ) : (
                      "提交审核"
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
