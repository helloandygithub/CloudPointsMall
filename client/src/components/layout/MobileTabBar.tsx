import { Link, useLocation } from "wouter";
import { Home, Cloud, ShoppingBag, User, Camera } from "lucide-react";
import { cn } from "@/lib/utils";

export function MobileTabBar() {
  const [location] = useLocation();

  const tabs = [
    { href: "/", label: "首页", icon: Home },
    { href: "/cloud-subsidy", label: "国补", icon: Cloud },
    { href: "/share-order", label: "晒单", icon: Camera },
    { href: "/points-mall", label: "商城", icon: ShoppingBag },
    { href: "/user-center", label: "我的", icon: User },
  ];

  // Only show on small screens
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg pb-safe">
      <div className="grid grid-cols-5 h-16">
        {tabs.map((tab) => {
          const isActive = location === tab.href;
          return (
            <Link 
              key={tab.href} 
              href={tab.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 transition-colors active:scale-95",
                isActive ? "text-primary" : "text-slate-500 hover:text-slate-900"
              )}
            >
              <tab.icon className={cn("h-6 w-6", isActive && "fill-current")} />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
