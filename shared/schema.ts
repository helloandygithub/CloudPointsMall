import { sql } from "drizzle-orm";
import { 
  pgTable, 
  text, 
  varchar, 
  integer, 
  timestamp, 
  boolean, 
  jsonb,
  pgEnum,
  decimal
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// 枚举定义
export const userStatusEnum = pgEnum('user_status', ['active', 'disabled']);
export const activityTypeEnum = pgEnum('activity_type', ['link_order', 'screenshot']);
export const activityStatusEnum = pgEnum('activity_status', ['ongoing', 'ended']);
export const applicationStatusEnum = pgEnum('application_status', ['pending', 'approved', 'rejected']);
export const productTypeEnum = pgEnum('product_type', ['physical', 'virtual']);
export const orderStatusEnum = pgEnum('order_status', ['pending_audit', 'pending_ship', 'shipped', 'completed', 'rejected']);
export const pointLogTypeEnum = pgEnum('point_log_type', ['earn_activity', 'spend_mall', 'system_adjust']);
export const bannerStatusEnum = pgEnum('banner_status', ['active', 'disabled']);
export const deliveryMethodEnum = pgEnum('delivery_method', ['express', 'email', 'auto']);
export const deliveryStatusEnum = pgEnum('delivery_status', ['pending', 'processing', 'shipped', 'delivered', 'completed', 'failed', 'cancelled']);

// 用户表
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mobile: varchar("mobile", { length: 11 }).notNull().unique(),
  nickname: text("nickname").notNull(),
  avatar: text("avatar"),
  email: text("email"),
  password: text("password").notNull(),
  pointBalance: integer("point_balance").notNull().default(0),
  status: userStatusEnum("status").notNull().default('active'),
  level: text("level").notNull().default('普通会员'),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// 短信验证码表
export const smsLogs = pgTable("sms_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mobile: varchar("mobile", { length: 11 }).notNull(),
  code: varchar("code", { length: 6 }).notNull(),
  type: integer("type").notNull(), // 1: 注册, 2: 登录
  isUsed: boolean("is_used").notNull().default(false),
  expireAt: timestamp("expire_at").notNull(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// 用户地址表
export const userAddresses = pgTable("user_addresses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  receiverName: text("receiver_name").notNull(),
  receiverPhone: varchar("receiver_phone", { length: 11 }).notNull(),
  region: text("region").notNull(), // 省市区
  detailAddress: text("detail_address").notNull(),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// 积分活动表
export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  bannerImg: text("banner_img").notNull(),
  guideText: text("guide_text").notNull(),
  type: activityTypeEnum("type").notNull(),
  jumpUrl: text("jump_url"), // type=1时使用
  rewardPoints: text("reward_points").notNull(), // 奖励描述
  status: activityStatusEnum("status").notNull().default('ongoing'),
  sort: integer("sort").notNull().default(0),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// 补贴活动表
export const subsidyActivities = pgTable("subsidy_activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  bannerImg: text("banner_img").notNull(),
  description: text("description").notNull(),
  subsidyAmount: decimal("subsidy_amount", { precision: 10, scale: 2 }).notNull(), // 补贴金额
  originalPrice: decimal("original_price", { precision: 10, scale: 2 }).notNull(), // 原价
  subsidyPrice: decimal("subsidy_price", { precision: 10, scale: 2 }).notNull(), // 补贴后价格
  category: text("category").notNull(), // 补贴类别：家电、数码、汽车等
  eligibilityRules: jsonb("eligibility_rules").notNull(), // 申请条件 JSON
  requiredDocuments: jsonb("required_documents").notNull(), // 所需材料 JSON
  applicationDeadline: timestamp("application_deadline"), // 申请截止时间
  maxParticipants: integer("max_participants"), // 最大参与人数
  currentParticipants: integer("current_participants").notNull().default(0), // 当前参与人数
  status: activityStatusEnum("status").notNull().default('ongoing'),
  sort: integer("sort").notNull().default(0),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// 国补申请表
export const subsidyApplications = pgTable("subsidy_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  activityId: varchar("activity_id").notNull().references(() => activities.id),
  activityType: activityTypeEnum("activity_type").notNull(),
  externalOrderNo: text("external_order_no"), // type=1时使用
  proofImgs: jsonb("proof_imgs"), // type=2时使用，JSON数组
  status: applicationStatusEnum("status").notNull().default('pending'),
  auditPoints: integer("audit_points"),
  auditRemark: text("audit_remark"),
  auditTime: timestamp("audit_time"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// 商品分类表
export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  sort: integer("sort").notNull().default(0),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// 商品表
export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  mainImage: text("main_image").notNull(),
  type: productTypeEnum("type").notNull(),
  pricePoints: integer("price_points").notNull(),
  stock: integer("stock").notNull().default(0),
  description: text("description").notNull(),
  isShelf: boolean("is_shelf").notNull().default(true),
  categoryId: varchar("category_id").references(() => categories.id),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// 兑换订单表
export const exchangeOrders = pgTable("exchange_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderSn: varchar("order_sn", { length: 32 }).notNull().unique(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  productId: varchar("product_id").notNull().references(() => products.id),
  productName: text("product_name").notNull(), // 快照
  productType: productTypeEnum("product_type").notNull(), // 快照
  pointCost: integer("point_cost").notNull(),
  status: orderStatusEnum("status").notNull().default('pending_audit'),
  deliveryInfo: jsonb("delivery_info").notNull(), // 收货信息快照
  logisticsInfo: jsonb("logistics_info"), // 物流信息
  deliveryProof: text("delivery_proof"), // 发货凭证
  adminRemark: text("admin_remark"),
  auditTime: timestamp("audit_time"),
  deliveryTime: timestamp("delivery_time"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// 积分流水表
export const pointLogs = pgTable("point_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: pointLogTypeEnum("type").notNull(),
  amount: integer("amount").notNull(), // 正数为增加，负数为减少
  balanceSnapshot: integer("balance_snapshot").notNull(), // 操作后余额
  relatedId: varchar("related_id"), // 关联的业务ID
  remark: text("remark").notNull(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// 轮播图表
export const banners = pgTable("banners", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  imageUrl: text("image_url").notNull(),
  linkUrl: text("link_url").notNull(),
  sort: integer("sort").notNull().default(0),
  status: bannerStatusEnum("status").notNull().default('active'),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users).pick({
  mobile: true,
  nickname: true,
  password: true,
  email: true,
});

export const selectUserSchema = createSelectSchema(users);

export const insertProductSchema = createInsertSchema(products);
export const selectProductSchema = createSelectSchema(products);

export const insertExchangeOrderSchema = createInsertSchema(exchangeOrders);
export const selectExchangeOrderSchema = createSelectSchema(exchangeOrders);

export const insertSubsidyApplicationSchema = createInsertSchema(subsidyApplications);
export const selectSubsidyApplicationSchema = createSelectSchema(subsidyApplications);

export const insertSubsidyActivitySchema = createInsertSchema(subsidyActivities);
export const selectSubsidyActivitySchema = createSelectSchema(subsidyActivities);

export const insertPointLogSchema = createInsertSchema(pointLogs);
export const selectPointLogSchema = createSelectSchema(pointLogs);

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;

export type ExchangeOrder = typeof exchangeOrders.$inferSelect;
export type InsertExchangeOrder = z.infer<typeof insertExchangeOrderSchema>;

export type SubsidyApplication = typeof subsidyApplications.$inferSelect;
export type InsertSubsidyApplication = z.infer<typeof insertSubsidyApplicationSchema>;

export type PointLog = typeof pointLogs.$inferSelect;
export type InsertPointLog = z.infer<typeof insertPointLogSchema>;

// 交付订单表
export const deliveryOrders = pgTable("delivery_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // 关联信息
  exchangeOrderId: varchar("exchange_order_id").notNull().references(() => exchangeOrders.id, { onDelete: 'cascade' }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  productId: varchar("product_id").notNull().references(() => products.id),
  
  // 订单快照信息
  orderSn: varchar("order_sn", { length: 32 }).notNull(),
  deliverySn: varchar("delivery_sn", { length: 32 }).notNull().unique(),
  productName: text("product_name").notNull(),
  productType: productTypeEnum("product_type").notNull(),
  
  // 交付方式和状态
  deliveryMethod: deliveryMethodEnum("delivery_method").notNull(),
  status: deliveryStatusEnum("status").notNull().default('pending'),
  
  // 收货信息 (JSON)
  deliveryInfo: jsonb("delivery_info").notNull(),
  
  // 物流信息 (JSON) - 实物商品
  logisticsInfo: jsonb("logistics_info"),
  
  // 虚拟商品交付内容 (JSON)
  virtualContent: jsonb("virtual_content"),
  
  // 交付凭证和备注
  deliveryProof: text("delivery_proof"),
  adminRemark: text("admin_remark"),
  userRemark: text("user_remark"),
  failureReason: text("failure_reason"),
  
  // 时间戳
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  processedAt: timestamp("processed_at"),
  shippedAt: timestamp("shipped_at"),
  deliveredAt: timestamp("delivered_at"),
  completedAt: timestamp("completed_at"),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Schema 验证
export const insertDeliveryOrderSchema = createInsertSchema(deliveryOrders);
export const selectDeliveryOrderSchema = createSelectSchema(deliveryOrders);

export type Activity = typeof activities.$inferSelect;
export type Banner = typeof banners.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type UserAddress = typeof userAddresses.$inferSelect;
export type SmsLog = typeof smsLogs.$inferSelect;
export type DeliveryOrder = typeof deliveryOrders.$inferSelect;
export type InsertDeliveryOrder = z.infer<typeof insertDeliveryOrderSchema>;
