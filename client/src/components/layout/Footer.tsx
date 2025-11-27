import { Cloud, Mail, Phone, MapPin, Facebook, Twitter, Instagram } from "lucide-react";
import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12 hidden md:grid">
          
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Cloud className="h-6 w-6 text-primary" />
              <span className="font-heading font-bold text-xl text-white">
                云享<span className="text-primary">积分</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed max-w-xs text-slate-400">
              将日常消费转化为有价值的积分奖励。加入我们，让每一笔消费都物超所值。
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading font-semibold text-white mb-6">平台导航</h3>
            <ul className="space-y-3 text-sm">
              <li><Link href="/share-order" className="hover:text-primary transition-colors">晒单领积分</Link></li>
              <li><Link href="/subsidy-zone" className="hover:text-primary transition-colors">补贴专区</Link></li>
              <li><Link href="/points-mall" className="hover:text-primary transition-colors">积分商城</Link></li>
              <li><Link href="/user-center" className="hover:text-primary transition-colors">个人中心</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-heading font-semibold text-white mb-6">客户服务</h3>
            <ul className="space-y-3 text-sm">
              <li><Link href="/service" className="hover:text-primary transition-colors">帮助中心</Link></li>
              <li><Link href="/service" className="hover:text-primary transition-colors">在线客服</Link></li>
              <li><a href="#" className="hover:text-primary transition-colors">服务条款</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">隐私政策</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-heading font-semibold text-white mb-6">联系我们</h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary shrink-0" />
                <span>北京市朝阳区科技园创新大厦 A座</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-primary shrink-0" />
                <span>400-123-4567</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-primary shrink-0" />
                <span>support@cloudshare.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 hidden md:flex">
          <p className="text-xs text-slate-500">
            © 2024 云享积分 (CloudShare Points). All rights reserved.
          </p>
          <div className="flex gap-4">
            <a href="#" className="p-2 rounded-full bg-slate-800 hover:bg-primary hover:text-white transition-all">
              <Facebook className="h-4 w-4" />
            </a>
            <a href="#" className="p-2 rounded-full bg-slate-800 hover:bg-primary hover:text-white transition-all">
              <Twitter className="h-4 w-4" />
            </a>
            <a href="#" className="p-2 rounded-full bg-slate-800 hover:bg-primary hover:text-white transition-all">
              <Instagram className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
