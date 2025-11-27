import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Cloud, Loader2 } from "lucide-react";
import { API_ENDPOINTS, apiPost } from "@/lib/api";

const loginSchema = z.object({
  phone: z.string().min(11, "请输入11位手机号码").max(11, "请输入11位手机号码"),
  password: z.string().optional(),
  code: z.string().optional(),
});

interface LoginResponse {
  status: 'success' | 'error';
  message: string;
  data?: {
    userId: string;
    mobile: string;
    nickname: string;
    pointBalance: number;
    avatar?: string;
    token: string;
  };
}

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [loginMethod, setLoginMethod] = useState<"password" | "sms">("password");

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: "",
      password: "",
      code: "",
    },
  });

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    if (loginMethod === "password" && !values.password) {
      form.setError("password", { message: "请输入密码" });
      return;
    }
    if (loginMethod === "sms" && !values.code) {
      form.setError("code", { message: "请输入验证码" });
      return;
    }

    setIsLoading(true);
    
    try {
      // 调用真实的登录API
      const response = await apiPost<LoginResponse>(API_ENDPOINTS.auth.login, {
        mobile: values.phone,
        password: values.password || "123456" // 如果是短信登录，使用默认密码
      });

      if (response.status === 'success' && response.data) {
        // 保存用户信息和token
        localStorage.setItem("cloudshare_auth", "true");
        localStorage.setItem("cloudshare_user", JSON.stringify(response.data));
        localStorage.setItem("cloudshare_token", response.data.token);
        
        // 触发认证状态更新事件
        window.dispatchEvent(new Event("auth-change"));

        toast({
          title: "欢迎回来!",
          description: `${response.data.nickname}，正在为您跳转...`,
        });
        
        setLocation("/user-center");
      } else {
        toast({
          title: "登录失败",
          description: response.message || "请检查手机号和密码",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "登录失败",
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
              登录账户
            </CardTitle>
            <CardDescription>
              请输入您的信息以访问账户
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

                <Tabs value={loginMethod} onValueChange={(v) => setLoginMethod(v as "password" | "sms")} className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-4 h-9 bg-slate-100">
                    <TabsTrigger value="password" className="text-xs">密码登录</TabsTrigger>
                    <TabsTrigger value="sms" className="text-xs">短信登录</TabsTrigger>
                  </TabsList>
                  <TabsContent value="password">
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>密码</FormLabel>
                          <FormControl>
                            <Input type="password" placeholder="••••••••" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>
                  <TabsContent value="sms">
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
                  </TabsContent>
                </Tabs>

                <Button type="submit" className="w-full text-lg py-6" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  立即登录
                </Button>
              </form>
            </Form>
          </CardContent>
          <CardFooter className="flex justify-center border-t p-6">
            <p className="text-sm text-slate-500">
              还没有账户？{" "}
              <Link href="/register" className="text-primary font-semibold hover:underline">
                立即注册
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
