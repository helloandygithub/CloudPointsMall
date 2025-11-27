import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Cloud, Loader2 } from "lucide-react";
import { API_ENDPOINTS, apiPost } from "@/lib/api";

const registerSchema = z.object({
  phone: z.string().min(11, "请输入11位手机号码").max(11, "请输入11位手机号码"),
  code: z.string().min(4, "验证码至少4位"),
});

interface RegisterResponse {
  status: 'success' | 'error';
  message: string;
  data?: {
    userId: string;
    mobile: string;
    nickname: string;
    pointBalance: number;
  };
}

export default function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      phone: "",
      code: "",
    },
  });

  async function onSubmit(values: z.infer<typeof registerSchema>) {
    setIsLoading(true);
    
    try {
      // 调用真实的注册API
      const response = await apiPost<RegisterResponse>(API_ENDPOINTS.auth.register, {
        mobile: values.phone,
        password: "123456", // 默认密码，实际应用中应该让用户设置
        nickname: `用户${values.phone.slice(-4)}`
      });

      if (response.status === 'success' && response.data) {
        // 自动登录：保存用户信息
        localStorage.setItem("cloudshare_auth", "true");
        localStorage.setItem("cloudshare_user", JSON.stringify(response.data));
        
        // 触发认证状态更新事件
        window.dispatchEvent(new Event("auth-change"));

        toast({
          title: "注册成功!",
          description: `欢迎加入云享积分社区，${response.data.nickname}！您已获得${response.data.pointBalance}积分奖励。`,
        });
        
        setLocation("/user-center");
      } else {
        toast({
          title: "注册失败",
          description: response.message || "注册过程中出现错误",
          variant: "destructive",
        });
        
        // 如果是手机号已存在，跳转到登录页
        if (response.message?.includes("已注册")) {
          setTimeout(() => setLocation("/login"), 2000);
        }
      }
    } catch (error: any) {
      toast({
        title: "注册失败",
        description: error.message || "网络错误，请稍后重试",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left Side - Visual */}
      <div className="hidden lg:flex flex-col justify-center items-center bg-slate-900 relative overflow-hidden p-12">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center opacity-20" />
        <div className="relative z-10 text-center space-y-6 max-w-lg">
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl inline-block mb-4">
            <Cloud className="h-16 w-16 text-primary" />
          </div>
          <h1 className="font-heading font-bold text-4xl text-white">加入云享积分社区</h1>
          <p className="text-slate-300 text-lg">
            开始将您的日常开销转化为实实在在的奖励。立即加入成千上万的精明消费者行列。
          </p>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex items-center justify-center p-6 lg:p-12 bg-slate-50">
        <Card className="w-full max-w-md shadow-xl border-0">
          <CardHeader className="space-y-1 text-center pb-8">
            <CardTitle className="font-heading text-2xl font-bold text-primary">
              创建账户
            </CardTitle>
            <CardDescription>
              输入手机号码即可开始注册
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>手机号码</FormLabel>
                      <FormControl>
                        <Input placeholder="13800000000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-2">
                  <FormField
                    control={form.control}
                    name="code"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel>验证码</FormLabel>
                        <FormControl>
                          <Input placeholder="1234" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="button" variant="outline" className="mt-8" onClick={() => toast({ title: "验证码已发送!", description: "1234" })}>
                    获取验证码
                  </Button>
                </div>

                <Button type="submit" className="w-full text-lg py-6" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  立即注册
                </Button>
              </form>
            </Form>
          </CardContent>
          <CardFooter className="flex justify-center border-t p-6">
            <p className="text-sm text-slate-500">
              已有账户？{" "}
              <Link href="/login" className="text-primary font-semibold hover:underline">
                立即登录
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
