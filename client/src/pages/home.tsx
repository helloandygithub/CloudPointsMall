import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Upload, ShoppingBag, Gift, ShieldCheck } from "lucide-react";
import heroImage from "@assets/generated_images/hero_banner_with_cloud_city_and_gold_coins.png";
import { BANNERS } from "@/lib/mockData";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-white -z-10" />
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
            <div className="flex-1 space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                云享积分平台 CloudShare
              </div>
              
              <h1 className="font-heading font-extrabold text-5xl lg:text-7xl leading-tight tracking-tight text-slate-900">
                让您的 <span className="text-primary">消费</span> 转化为 <span className="text-secondary">收益</span>
              </h1>
              
              <p className="text-lg lg:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                参与国补活动或上传购物账单，即刻赚取积分，兑换海量精选好礼。
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link href="/share-order">
                  <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-lg hover:shadow-xl transition-all">
                    开始赚积分
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/points-mall">
                  <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full border-2">
                    浏览商城
                  </Button>
                </Link>
              </div>

              <div className="pt-8 flex items-center justify-center lg:justify-start gap-8 text-slate-500">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-green-500" />
                  <span className="text-sm font-medium">安全保障</span>
                </div>
                <div className="flex items-center gap-2">
                  <Gift className="h-5 w-5 text-amber-500" />
                  <span className="text-sm font-medium">即时奖励</span>
                </div>
              </div>
            </div>
            
            <div className="flex-1 w-full max-w-[600px] lg:max-w-none">
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-purple-500/20 rounded-full blur-3xl -z-10" />
                <img 
                  src={heroImage} 
                  alt="Cloud City with Coins" 
                  className="w-full h-auto rounded-3xl shadow-2xl border-8 border-white/50 backdrop-blur-sm"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-heading font-bold text-3xl lg:text-4xl mb-4 text-slate-900">平台优势</h2>
            <p className="text-slate-600 text-lg">简单几步，最大化您的日常消费价值。</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Upload,
                title: "参与活动",
                desc: "通过指定链接下单或上传小票，参与多种补贴活动。",
                color: "text-blue-500",
                bg: "bg-blue-50"
              },
              {
                icon: ShieldCheck,
                title: "智能核验",
                desc: "系统快速核验您的订单或凭证，24小时内完成审核。",
                color: "text-purple-500",
                bg: "bg-purple-50"
              },
              {
                icon: ShoppingBag,
                title: "积分兑换",
                desc: "积分即时到账，可用于兑换实物商品或虚拟卡券。",
                color: "text-amber-500",
                bg: "bg-amber-50"
              }
            ].map((feature, i) => (
              <div key={i} className="group p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:border-primary/20 hover:shadow-lg transition-all duration-300">
                <div className={`w-16 h-16 rounded-2xl ${feature.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className={`h-8 w-8 ${feature.color}`} />
                </div>
                <h3 className="font-heading font-bold text-xl mb-3 text-slate-900">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Banners Section */}
      <section className="py-24 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            {BANNERS.map((banner) => (
              <Link key={banner.id} href={banner.link_url}>
                <div className="group relative h-[300px] rounded-3xl overflow-hidden cursor-pointer shadow-lg">
                  <img src={banner.image_url} alt="Banner" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-8">
                    <h3 className="font-heading font-bold text-3xl text-white mb-2">
                      {banner.link_url.includes("subsidy") ? "补贴专区" : "积分商城"}
                    </h3>
                    <p className="text-white/80 mb-4">
                      {banner.link_url.includes("subsidy") ? "参与活动，赚取高额积分。" : "用积分兑换精美礼品。"}
                    </p>
                    <span className="inline-flex items-center text-white font-medium group-hover:translate-x-2 transition-transform">
                      立即查看 <ArrowRight className="ml-2 h-4 w-4" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
