import { Link, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Coins, Cloud, LogOut, Bell } from "lucide-react";
import { MOCK_USER } from "@/lib/mockData";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [location] = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Check initial auth state
    const checkAuth = () => {
      const auth = localStorage.getItem("cloudshare_auth");
      setIsLoggedIn(!!auth);
    };
    checkAuth();

    // Listen for auth changes
    const handleAuthChange = () => checkAuth();
    window.addEventListener("auth-change", handleAuthChange);

    // Scroll listener
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("auth-change", handleAuthChange);
    };
  }, []);

  const navLinks = [
    { href: "/", label: "首页" },
    { href: "/cloud-subsidy", label: "国补上云" },
    { href: "/share-order", label: "晒单领积分" },
    { href: "/subsidy-zone", label: "活动专区" },
    { href: "/points-mall", label: "积分商城" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("cloudshare_auth");
    window.dispatchEvent(new Event("auth-change"));
    window.location.href = '/login';
  };

  return (
    <nav 
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b",
        isScrolled 
          ? "bg-white/90 backdrop-blur-md border-gray-200 py-2 shadow-sm" 
          : "bg-transparent border-transparent py-4"
      )}
    >
      <div className="container mx-auto px-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-primary/10 p-2 rounded-xl group-hover:bg-primary/20 transition-colors">
            <Cloud className="h-6 w-6 text-primary" />
          </div>
          <span className="font-heading font-bold text-xl tracking-tight text-foreground">
            云享<span className="text-primary">积分</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.href} 
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary relative",
                location === link.href 
                  ? "text-primary font-semibold after:absolute after:bottom-[-4px] after:left-0 after:w-full after:h-0.5 after:bg-primary after:rounded-full" 
                  : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Auth / User */}
        <div className="hidden md:flex items-center gap-4">
          {isLoggedIn ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 bg-amber-100/50 px-3 py-1.5 rounded-full border border-amber-200/50">
                <Bell className="h-4 w-4 text-amber-500" />
                <span className="text-sm font-bold text-amber-700">通知</span>
              </div>
              
              {/* Avatar - Click goes to User Center */}
              <Link href="/user-center">
                <Button variant="ghost" className="relative h-10 w-10 rounded-full hover:bg-transparent">
                  <Avatar className="h-10 w-10 border-2 border-white shadow-sm transition-transform hover:scale-105">
                    <AvatarImage src={MOCK_USER.avatar} alt={MOCK_USER.nickname} />
                    <AvatarFallback>AC</AvatarFallback>
                  </Avatar>
                </Button>
              </Link>

              {/* Logout Dropdown/Button */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-slate-500 hover:text-red-600 hover:bg-red-50">
                     <LogOut className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                   <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer">
                     退出登录
                   </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost">登录</Button>
              </Link>
              <Link href="/register">
                <Button>注册</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden">
          <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <div className="flex flex-col gap-6 mt-8">
                 {isLoggedIn && (
                  <div className="flex items-center gap-3 pb-6 border-b">
                    <Link href="/user-center" onClick={() => setIsMobileOpen(false)}>
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={MOCK_USER.avatar} />
                        <AvatarFallback>AC</AvatarFallback>
                      </Avatar>
                    </Link>
                    <div>
                      <p className="font-medium">{MOCK_USER.nickname}</p>
                      <div className="flex items-center gap-1 text-amber-600">
                        <Bell className="h-3 w-3" />
                        <span className="text-sm font-bold">通知</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  {navLinks.map((link) => (
                    <Link 
                      key={link.href} 
                      href={link.href}
                      onClick={() => setIsMobileOpen(false)}
                      className={cn(
                        "px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                        location === link.href 
                          ? "bg-primary/10 text-primary" 
                          : "hover:bg-muted text-foreground"
                      )}
                    >
                      {link.label}
                    </Link>
                  ))}
                  <Link 
                    href="/user-center"
                    onClick={() => setIsMobileOpen(false)}
                    className={cn(
                      "px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                      location === "/user-center"
                        ? "bg-primary/10 text-primary" 
                        : "hover:bg-muted text-foreground"
                    )}
                  >
                    个人中心
                  </Link>
                </div>

                {isLoggedIn ? (
                  <div className="mt-auto">
                    <Button variant="outline" className="w-full text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200" onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      退出登录
                    </Button>
                  </div>
                ) : (
                   <div className="mt-auto">
                    <Link href="/login" onClick={() => setIsMobileOpen(false)} className="w-full block mb-2">
                      <Button variant="ghost" className="w-full">登录</Button>
                    </Link>
                    <Link href="/register" onClick={() => setIsMobileOpen(false)} className="w-full block">
                      <Button className="w-full">注册</Button>
                    </Link>
                   </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
