import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Cloud, Loader2 } from "lucide-react";

const authSchema = z.object({
  phone: z.string().min(11, "请输入11位手机号码").max(11, "请输入11位手机号码"),
  code: z.string().min(4, "验证码至少4位").optional(),
  password: z.string().min(6, "密码至少6位").optional(),
});

export default function Auth() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  // Initialize mode from URL query param
  const searchParams = new URLSearchParams(window.location.search);
  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";
  const [mode, setMode] = useState<"login" | "register">(initialMode);

  // Listen for URL changes to update tab if user clicks Navbar links while on this page
  useEffect(() => {
    const handleUrlChange = () => {
      const params = new URLSearchParams(window.location.search);
      const m = params.get("mode");
      if (m === "register" || m === "login") {
        setMode(m);
      }
    };
    
    window.addEventListener('popstate', handleUrlChange);
    // Check periodically or depend on location prop if passed? 
    // Since wouter doesn't trigger re-render for query params easily, 
    // we rely on the initial load mostly, or manual tab switching.
    // But for Navbar clicks (which are pushState), we might need a listener.
    // For simplicity, the Navbar links will be regular Links which use pushState.
    
    // Actually, better to just update URL when tab changes
    return () => window.removeEventListener('popstate', handleUrlChange);
  }, []);

  const form = useForm<z.infer<typeof authSchema>>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      phone: "",
      code: "",
      password: "",
    },
  });

  // Update URL when tab changes
  const handleTabChange = (value: string) => {
    setMode(value as "login" | "register");
    const newUrl = `/auth?mode=${value}`;
    window.history.pushState({}, "", newUrl);
  };

  async function onSubmit(values: z.infer<typeof authSchema>) {
    setIsLoading(true);
    
    // Mock API call
    setTimeout(() => {
      setIsLoading(false);
      
      // Set auth token and user data
      localStorage.setItem("cloudshare_auth", "true");
      
      // Create user data
      const userData = {
        userId: 'user_123',
        phone: values.phone,
        name: '用户123',
        pointBalance: 100
      };
      localStorage.setItem("cloudshare_user", JSON.stringify(userData));
      
      // Dispatch event for auth state update
      window.dispatchEvent(new Event("auth-change"));

      toast({
        title: mode === "login" ? "欢迎回来!" : "注册成功!",
        description: "正在为您跳转...",
      });
      setLocation("/user-center");
    }, 1500);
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
              {mode === "login" ? "登录账户" : "创建账户"}
            </CardTitle>
            <CardDescription>
              {mode === "login" ? "请输入您的信息以访问账户" : "输入手机号码即可开始注册"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={mode} onValueChange={handleTabChange} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-8">
                <TabsTrigger value="login">登录</TabsTrigger>
                <TabsTrigger value="register">注册</TabsTrigger>
              </TabsList>
              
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

                  {mode === "login" ? (
                    <Tabs defaultValue="password" className="w-full">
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
                  ) : (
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
                  )}

                  <Button type="submit" className="w-full text-lg py-6" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {mode === "login" ? "立即登录" : "立即注册"}
                  </Button>
                </form>
              </Form>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
