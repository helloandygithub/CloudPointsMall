"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.selectPointLogSchema = exports.insertPointLogSchema = exports.selectSubsidyActivitySchema = exports.insertSubsidyActivitySchema = exports.selectSubsidyApplicationSchema = exports.insertSubsidyApplicationSchema = exports.selectExchangeOrderSchema = exports.insertExchangeOrderSchema = exports.selectProductSchema = exports.insertProductSchema = exports.selectUserSchema = exports.insertUserSchema = exports.banners = exports.pointLogs = exports.exchangeOrders = exports.products = exports.categories = exports.subsidyApplications = exports.subsidyActivities = exports.activities = exports.userAddresses = exports.smsLogs = exports.users = exports.bannerStatusEnum = exports.pointLogTypeEnum = exports.orderStatusEnum = exports.productTypeEnum = exports.applicationStatusEnum = exports.activityStatusEnum = exports.activityTypeEnum = exports.userStatusEnum = void 0;
const drizzle_orm_1 = require("drizzle-orm");
const pg_core_1 = require("drizzle-orm/pg-core");
const drizzle_zod_1 = require("drizzle-zod");
exports.userStatusEnum = (0, pg_core_1.pgEnum)('user_status', ['active', 'disabled']);
exports.activityTypeEnum = (0, pg_core_1.pgEnum)('activity_type', ['link_order', 'screenshot']);
exports.activityStatusEnum = (0, pg_core_1.pgEnum)('activity_status', ['ongoing', 'ended']);
exports.applicationStatusEnum = (0, pg_core_1.pgEnum)('application_status', ['pending', 'approved', 'rejected']);
exports.productTypeEnum = (0, pg_core_1.pgEnum)('product_type', ['physical', 'virtual']);
exports.orderStatusEnum = (0, pg_core_1.pgEnum)('order_status', ['pending_audit', 'pending_ship', 'shipped', 'completed', 'rejected']);
exports.pointLogTypeEnum = (0, pg_core_1.pgEnum)('point_log_type', ['earn_activity', 'spend_mall', 'system_adjust']);
exports.bannerStatusEnum = (0, pg_core_1.pgEnum)('banner_status', ['active', 'disabled']);
exports.users = (0, pg_core_1.pgTable)("users", {
    id: (0, pg_core_1.varchar)("id").primaryKey().default((0, drizzle_orm_1.sql) `gen_random_uuid()`),
    mobile: (0, pg_core_1.varchar)("mobile", { length: 11 }).notNull().unique(),
    nickname: (0, pg_core_1.text)("nickname").notNull(),
    avatar: (0, pg_core_1.text)("avatar"),
    email: (0, pg_core_1.text)("email"),
    password: (0, pg_core_1.text)("password").notNull(),
    pointBalance: (0, pg_core_1.integer)("point_balance").notNull().default(0),
    status: (0, exports.userStatusEnum)("status").notNull().default('active'),
    level: (0, pg_core_1.text)("level").notNull().default('普通会员'),
    createdAt: (0, pg_core_1.timestamp)("created_at").notNull().default((0, drizzle_orm_1.sql) `now()`),
    updatedAt: (0, pg_core_1.timestamp)("updated_at").notNull().default((0, drizzle_orm_1.sql) `now()`),
});
exports.smsLogs = (0, pg_core_1.pgTable)("sms_logs", {
    id: (0, pg_core_1.varchar)("id").primaryKey().default((0, drizzle_orm_1.sql) `gen_random_uuid()`),
    mobile: (0, pg_core_1.varchar)("mobile", { length: 11 }).notNull(),
    code: (0, pg_core_1.varchar)("code", { length: 6 }).notNull(),
    type: (0, pg_core_1.integer)("type").notNull(),
    isUsed: (0, pg_core_1.boolean)("is_used").notNull().default(false),
    expireAt: (0, pg_core_1.timestamp)("expire_at").notNull(),
    createdAt: (0, pg_core_1.timestamp)("created_at").notNull().default((0, drizzle_orm_1.sql) `now()`),
});
exports.userAddresses = (0, pg_core_1.pgTable)("user_addresses", {
    id: (0, pg_core_1.varchar)("id").primaryKey().default((0, drizzle_orm_1.sql) `gen_random_uuid()`),
    userId: (0, pg_core_1.varchar)("user_id").notNull().references(() => exports.users.id, { onDelete: 'cascade' }),
    receiverName: (0, pg_core_1.text)("receiver_name").notNull(),
    receiverPhone: (0, pg_core_1.varchar)("receiver_phone", { length: 11 }).notNull(),
    region: (0, pg_core_1.text)("region").notNull(),
    detailAddress: (0, pg_core_1.text)("detail_address").notNull(),
    isDefault: (0, pg_core_1.boolean)("is_default").notNull().default(false),
    createdAt: (0, pg_core_1.timestamp)("created_at").notNull().default((0, drizzle_orm_1.sql) `now()`),
});
exports.activities = (0, pg_core_1.pgTable)("activities", {
    id: (0, pg_core_1.varchar)("id").primaryKey().default((0, drizzle_orm_1.sql) `gen_random_uuid()`),
    title: (0, pg_core_1.text)("title").notNull(),
    bannerImg: (0, pg_core_1.text)("banner_img").notNull(),
    guideText: (0, pg_core_1.text)("guide_text").notNull(),
    type: (0, exports.activityTypeEnum)("type").notNull(),
    jumpUrl: (0, pg_core_1.text)("jump_url"),
    rewardPoints: (0, pg_core_1.text)("reward_points").notNull(),
    status: (0, exports.activityStatusEnum)("status").notNull().default('ongoing'),
    sort: (0, pg_core_1.integer)("sort").notNull().default(0),
    createdAt: (0, pg_core_1.timestamp)("created_at").notNull().default((0, drizzle_orm_1.sql) `now()`),
});
exports.subsidyActivities = (0, pg_core_1.pgTable)("subsidy_activities", {
    id: (0, pg_core_1.varchar)("id").primaryKey().default((0, drizzle_orm_1.sql) `gen_random_uuid()`),
    title: (0, pg_core_1.text)("title").notNull(),
    bannerImg: (0, pg_core_1.text)("banner_img").notNull(),
    description: (0, pg_core_1.text)("description").notNull(),
    subsidyAmount: (0, pg_core_1.decimal)("subsidy_amount", { precision: 10, scale: 2 }).notNull(),
    originalPrice: (0, pg_core_1.decimal)("original_price", { precision: 10, scale: 2 }).notNull(),
    subsidyPrice: (0, pg_core_1.decimal)("subsidy_price", { precision: 10, scale: 2 }).notNull(),
    category: (0, pg_core_1.text)("category").notNull(),
    eligibilityRules: (0, pg_core_1.jsonb)("eligibility_rules").notNull(),
    requiredDocuments: (0, pg_core_1.jsonb)("required_documents").notNull(),
    applicationDeadline: (0, pg_core_1.timestamp)("application_deadline"),
    maxParticipants: (0, pg_core_1.integer)("max_participants"),
    currentParticipants: (0, pg_core_1.integer)("current_participants").notNull().default(0),
    status: (0, exports.activityStatusEnum)("status").notNull().default('ongoing'),
    sort: (0, pg_core_1.integer)("sort").notNull().default(0),
    createdAt: (0, pg_core_1.timestamp)("created_at").notNull().default((0, drizzle_orm_1.sql) `now()`),
    updatedAt: (0, pg_core_1.timestamp)("updated_at").notNull().default((0, drizzle_orm_1.sql) `now()`),
});
exports.subsidyApplications = (0, pg_core_1.pgTable)("subsidy_applications", {
    id: (0, pg_core_1.varchar)("id").primaryKey().default((0, drizzle_orm_1.sql) `gen_random_uuid()`),
    userId: (0, pg_core_1.varchar)("user_id").notNull().references(() => exports.users.id, { onDelete: 'cascade' }),
    activityId: (0, pg_core_1.varchar)("activity_id").notNull().references(() => exports.activities.id),
    activityType: (0, exports.activityTypeEnum)("activity_type").notNull(),
    externalOrderNo: (0, pg_core_1.text)("external_order_no"),
    proofImgs: (0, pg_core_1.jsonb)("proof_imgs"),
    status: (0, exports.applicationStatusEnum)("status").notNull().default('pending'),
    auditPoints: (0, pg_core_1.integer)("audit_points"),
    auditRemark: (0, pg_core_1.text)("audit_remark"),
    auditTime: (0, pg_core_1.timestamp)("audit_time"),
    createdAt: (0, pg_core_1.timestamp)("created_at").notNull().default((0, drizzle_orm_1.sql) `now()`),
});
exports.categories = (0, pg_core_1.pgTable)("categories", {
    id: (0, pg_core_1.varchar)("id").primaryKey().default((0, drizzle_orm_1.sql) `gen_random_uuid()`),
    name: (0, pg_core_1.text)("name").notNull(),
    sort: (0, pg_core_1.integer)("sort").notNull().default(0),
    createdAt: (0, pg_core_1.timestamp)("created_at").notNull().default((0, drizzle_orm_1.sql) `now()`),
});
exports.products = (0, pg_core_1.pgTable)("products", {
    id: (0, pg_core_1.varchar)("id").primaryKey().default((0, drizzle_orm_1.sql) `gen_random_uuid()`),
    name: (0, pg_core_1.text)("name").notNull(),
    mainImage: (0, pg_core_1.text)("main_image").notNull(),
    type: (0, exports.productTypeEnum)("type").notNull(),
    pricePoints: (0, pg_core_1.integer)("price_points").notNull(),
    stock: (0, pg_core_1.integer)("stock").notNull().default(0),
    description: (0, pg_core_1.text)("description").notNull(),
    isShelf: (0, pg_core_1.boolean)("is_shelf").notNull().default(true),
    categoryId: (0, pg_core_1.varchar)("category_id").references(() => exports.categories.id),
    createdAt: (0, pg_core_1.timestamp)("created_at").notNull().default((0, drizzle_orm_1.sql) `now()`),
    updatedAt: (0, pg_core_1.timestamp)("updated_at").notNull().default((0, drizzle_orm_1.sql) `now()`),
});
exports.exchangeOrders = (0, pg_core_1.pgTable)("exchange_orders", {
    id: (0, pg_core_1.varchar)("id").primaryKey().default((0, drizzle_orm_1.sql) `gen_random_uuid()`),
    orderSn: (0, pg_core_1.varchar)("order_sn", { length: 32 }).notNull().unique(),
    userId: (0, pg_core_1.varchar)("user_id").notNull().references(() => exports.users.id, { onDelete: 'cascade' }),
    productId: (0, pg_core_1.varchar)("product_id").notNull().references(() => exports.products.id),
    productName: (0, pg_core_1.text)("product_name").notNull(),
    productType: (0, exports.productTypeEnum)("product_type").notNull(),
    pointCost: (0, pg_core_1.integer)("point_cost").notNull(),
    status: (0, exports.orderStatusEnum)("status").notNull().default('pending_audit'),
    deliveryInfo: (0, pg_core_1.jsonb)("delivery_info").notNull(),
    logisticsInfo: (0, pg_core_1.jsonb)("logistics_info"),
    deliveryProof: (0, pg_core_1.text)("delivery_proof"),
    adminRemark: (0, pg_core_1.text)("admin_remark"),
    auditTime: (0, pg_core_1.timestamp)("audit_time"),
    deliveryTime: (0, pg_core_1.timestamp)("delivery_time"),
    createdAt: (0, pg_core_1.timestamp)("created_at").notNull().default((0, drizzle_orm_1.sql) `now()`),
});
exports.pointLogs = (0, pg_core_1.pgTable)("point_logs", {
    id: (0, pg_core_1.varchar)("id").primaryKey().default((0, drizzle_orm_1.sql) `gen_random_uuid()`),
    userId: (0, pg_core_1.varchar)("user_id").notNull().references(() => exports.users.id, { onDelete: 'cascade' }),
    type: (0, exports.pointLogTypeEnum)("type").notNull(),
    amount: (0, pg_core_1.integer)("amount").notNull(),
    balanceSnapshot: (0, pg_core_1.integer)("balance_snapshot").notNull(),
    relatedId: (0, pg_core_1.varchar)("related_id"),
    remark: (0, pg_core_1.text)("remark").notNull(),
    createdAt: (0, pg_core_1.timestamp)("created_at").notNull().default((0, drizzle_orm_1.sql) `now()`),
});
exports.banners = (0, pg_core_1.pgTable)("banners", {
    id: (0, pg_core_1.varchar)("id").primaryKey().default((0, drizzle_orm_1.sql) `gen_random_uuid()`),
    imageUrl: (0, pg_core_1.text)("image_url").notNull(),
    linkUrl: (0, pg_core_1.text)("link_url").notNull(),
    sort: (0, pg_core_1.integer)("sort").notNull().default(0),
    status: (0, exports.bannerStatusEnum)("status").notNull().default('active'),
    createdAt: (0, pg_core_1.timestamp)("created_at").notNull().default((0, drizzle_orm_1.sql) `now()`),
});
exports.insertUserSchema = (0, drizzle_zod_1.createInsertSchema)(exports.users).pick({
    mobile: true,
    nickname: true,
    password: true,
    email: true,
});
exports.selectUserSchema = (0, drizzle_zod_1.createSelectSchema)(exports.users);
exports.insertProductSchema = (0, drizzle_zod_1.createInsertSchema)(exports.products);
exports.selectProductSchema = (0, drizzle_zod_1.createSelectSchema)(exports.products);
exports.insertExchangeOrderSchema = (0, drizzle_zod_1.createInsertSchema)(exports.exchangeOrders);
exports.selectExchangeOrderSchema = (0, drizzle_zod_1.createSelectSchema)(exports.exchangeOrders);
exports.insertSubsidyApplicationSchema = (0, drizzle_zod_1.createInsertSchema)(exports.subsidyApplications);
exports.selectSubsidyApplicationSchema = (0, drizzle_zod_1.createSelectSchema)(exports.subsidyApplications);
exports.insertSubsidyActivitySchema = (0, drizzle_zod_1.createInsertSchema)(exports.subsidyActivities);
exports.selectSubsidyActivitySchema = (0, drizzle_zod_1.createSelectSchema)(exports.subsidyActivities);
exports.insertPointLogSchema = (0, drizzle_zod_1.createInsertSchema)(exports.pointLogs);
exports.selectPointLogSchema = (0, drizzle_zod_1.createSelectSchema)(exports.pointLogs);
//# sourceMappingURL=schema.js.map