import subsidyBanner from "@assets/generated_images/subsidy_zone_banner_with_discount_tag.png";
import mallBanner from "@assets/generated_images/points_mall_storefront_illustration.png";
import tencentCloudBanner from "@assets/generated_images/tencent_cloud_products.png";
import tencentMeetingBanner from "@assets/generated_images/tencent_meeting_full_capabilities.png";

// 1. User & Basic Modules
export interface User {
  id: string;
  mobile: string; // unique, phone number
  nickname: string;
  avatar: string;
  email?: string; // For virtual product delivery
  point_balance: number; // Core field
  status: "active" | "disabled";
  created_at: string;
  level: string; // Keeping for UI display
}

export interface SmsLog {
  id: string;
  mobile: string;
  code: string;
  type: 1 | 2; // 1: Register, 2: Login
  is_used: boolean;
  expire_at: string;
}

export interface UserAddress {
  id: string;
  user_id: string;
  receiver_name: string;
  receiver_phone: string;
  region: string; // province + city + district
  detail_address: string;
  is_default: boolean;
}

export interface PointLog {
  id: string;
  user_id: string;
  type: 1 | 2 | 3; // 1: Subsidy Grant (Earn), 2: Mall Exchange (Spend), 3: System Adjust
  amount: number; // Positive for earn, negative for spend
  balance_snapshot: number;
  related_id: string; // subsidy_application_id or exchange_order_id
  remark: string;
  created_at: string;
}

// 2. Subsidy Activity Module (Earn Points)
export interface Activity {
  id: string;
  title: string;
  banner_img: string;
  guide_text: string;
  type: 1 | 2; // 1: Link Order (Cloud Subsidy), 2: Screenshot (Receipt Share)
  jump_url?: string; // For type 1
  reward_points: string; // e.g., "100-500" or "10% of order"
  status: "ongoing" | "ended";
  sort: number;
}

export interface SubsidyApplication {
  id: string;
  user_id: string;
  activity_id: string;
  activity_type: 1 | 2;
  external_order_no?: string; // For type 1
  proof_imgs?: string[]; // For type 2, JSON array
  status: 0 | 1 | 2; // 0: Pending, 1: Approved, 2: Rejected
  audit_points?: number; // Final points granted
  audit_remark?: string;
  audit_time?: string;
  created_at: string;
}

// 3. Points Mall Module (Spend Points) & Subsidy Products
export interface Category {
  id: string;
  name: string;
  sort: number;
}

export interface Product {
  id: string;
  name: string;
  main_image: string;
  type: 1 | 2; // 1: Physical, 2: Virtual
  price_points: number;
  stock: number;
  description: string;
  is_shelf: boolean;
  created_at: string;
}

export interface ExchangeOrder {
  id: string;
  order_sn: string;
  user_id: string;
  product_id: string;
  product_name: string; // Snapshot
  product_type: 1 | 2; // Snapshot
  point_cost: number;
  status: 0 | 1 | 2 | 3 | 4; 
  // 0: Pending Audit (Stock/Qual check), 1: Pending Ship, 2: Shipped/Delivered, 3: Completed, 4: Rejected
  
  // Delivery Info Snapshot
  delivery_info: {
    // Physical
    receiver_name?: string;
    receiver_phone?: string;
    address?: string;
    // Virtual
    email?: string;
    mobile?: string;
  };

  // Logistics Info (Admin filled)
  logistics_info?: {
    company?: string;     // Physical
    tracking_no?: string; // Physical
    card_info?: string;   // Virtual
    status_msg?: string;  // Virtual e.g. "Email sent"
  };

  delivery_proof?: string; // Admin uploads proof image/text
  admin_remark?: string;
  audit_time?: string;
  delivery_time?: string;
  created_at: string;
}

// 4. Operations Module
export interface Banner {
  id: string;
  image_url: string;
  link_url: string;
  sort: number;
  status: "active" | "disabled";
}

// --- MOCK DATA ---

export const MOCK_USER: User = {
  id: "u1",
  mobile: "13800138000",
  nickname: "陈小明",
  avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150",
  point_balance: 1250,
  status: "active",
  created_at: "2023-01-01",
  level: "黄金会员"
};

export const BANNERS: Banner[] = [
  {
    id: "b1",
    image_url: subsidyBanner,
    link_url: "/subsidy-zone",
    sort: 1,
    status: "active"
  },
  {
    id: "b2",
    image_url: mallBanner,
    link_url: "/points-mall",
    sort: 2,
    status: "active"
  }
];

export const ACTIVITIES: Activity[] = [
  {
    id: "a1",
    title: "腾讯云国补上云活动",
    banner_img: tencentCloudBanner,
    guide_text: "通过国补专属链接购买腾讯云产品，享受政府补贴优惠。",
    type: 1,
    jump_url: "https://partner.cloud.tencent.com/invitation/1000137170685e95af2850569?inviteType=2",
    reward_points: "订单金额20%",
    status: "ongoing",
    sort: 1
  },
  {
    id: "a2",
    title: "每日晒单领积分",
    banner_img: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&h=300",
    guide_text: "上传任意消费小票，审核通过即送积分。",
    type: 2,
    reward_points: "1元=1积分",
    status: "ongoing",
    sort: 2
  },
  {
    id: "a3",
    title: "腾讯会议企业版特惠",
    banner_img: tencentMeetingBanner,
    guide_text: "企业级视频会议解决方案，额外赠送5000积分。",
    type: 1,
    jump_url: "https://partner.cloud.tencent.com/invitation/1000154835165f4caa649777f?inviteType=2",
    reward_points: "5000积分",
    status: "ongoing",
    sort: 3
  }
];

export const PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "10元通用购物券",
    main_image: "https://images.unsplash.com/photo-1556742046-806950912120?auto=format&fit=crop&w=400&h=400",
    type: 2, // Virtual
    price_points: 1000,
    stock: 999,
    description: "适用于所有合作商户。",
    is_shelf: true,
    created_at: "2023-01-01"
  },
  {
    id: "p2",
    name: "智能电饭煲",
    main_image: "https://images.unsplash.com/photo-1544233726-9f1d2b27be8b?auto=format&fit=crop&w=400&h=400",
    type: 1, // Physical
    price_points: 29900,
    stock: 50,
    description: "4L大容量智能温控，政府补贴爆款。",
    is_shelf: true,
    created_at: "2023-01-01"
  },
  {
    id: "p3",
    name: "腾讯视频VIP月卡",
    main_image: "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=400&h=400",
    type: 2, // Virtual
    price_points: 2500,
    stock: 1000,
    description: "自动发货，即时到账。",
    is_shelf: true,
    created_at: "2023-02-01"
  },
  {
    id: "p4",
    name: "降噪耳机",
    main_image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&h=400",
    type: 1, // Physical
    price_points: 49900,
    stock: 20,
    description: "主动降噪，超长续航，限时补贴。",
    is_shelf: true,
    created_at: "2023-01-05"
  }
];

export const EXCHANGE_ORDERS: ExchangeOrder[] = [
  {
    id: "eo1",
    order_sn: "E202310150001",
    user_id: "u1",
    product_id: "p1",
    product_name: "10元通用购物券",
    product_type: 2, // Virtual
    point_cost: 1000,
    status: 3, // Completed
    delivery_info: {
      mobile: "13800138000"
    },
    logistics_info: {
        status_msg: "已短信发送卡密"
    },
    created_at: "2023-10-15"
  }
];

export const SUBSIDY_APPLICATIONS: SubsidyApplication[] = [
  {
    id: "sa1",
    user_id: "u1",
    activity_id: "a2",
    activity_type: 2, // Screenshot
    proof_imgs: ["https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=200&h=200"],
    status: 1, // Approved
    audit_points: 500,
    audit_remark: "审核通过",
    audit_time: "2023-10-11",
    created_at: "2023-10-10"
  },
  {
    id: "sa2",
    user_id: "u1",
    activity_id: "a2",
    activity_type: 2,
    proof_imgs: ["https://images.unsplash.com/photo-1554224154-260312c3a8fd?auto=format&fit=crop&w=200&h=200"],
    status: 0, // Pending
    created_at: "2023-10-22"
  }
];

export const POINT_LOGS: PointLog[] = [
  {
    id: "pl1",
    user_id: "u1",
    type: 1, // Activity Earn
    amount: 500,
    balance_snapshot: 1750,
    related_id: "sa1",
    description: "国补活动审核通过奖励", // Mapped from audit_remark logic basically
    remark: "国补活动审核通过奖励",
    created_at: "2023-10-11"
  },
  {
    id: "pl2",
    user_id: "u1",
    type: 2, // Mall Spend
    amount: -1000,
    balance_snapshot: 750,
    related_id: "eo1",
    description: "兑换 10元通用购物券",
    remark: "兑换 10元通用购物券",
    created_at: "2023-10-15"
  },
  {
    id: "pl3",
    user_id: "u1",
    type: 1, // Activity Earn
    amount: 500, // Just an example
    balance_snapshot: 1250,
    related_id: "sys",
    description: "系统赠送",
    remark: "系统赠送",
    created_at: "2023-10-20"
  }
];
