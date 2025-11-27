CREATE TYPE "public"."activity_status" AS ENUM('ongoing', 'ended');--> statement-breakpoint
CREATE TYPE "public"."activity_type" AS ENUM('link_order', 'screenshot');--> statement-breakpoint
CREATE TYPE "public"."application_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."banner_status" AS ENUM('active', 'disabled');--> statement-breakpoint
CREATE TYPE "public"."order_status" AS ENUM('pending_audit', 'pending_ship', 'shipped', 'completed', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."point_log_type" AS ENUM('earn_activity', 'spend_mall', 'system_adjust');--> statement-breakpoint
CREATE TYPE "public"."product_type" AS ENUM('physical', 'virtual');--> statement-breakpoint
CREATE TYPE "public"."user_status" AS ENUM('active', 'disabled');--> statement-breakpoint
CREATE TABLE "activities" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"banner_img" text NOT NULL,
	"guide_text" text NOT NULL,
	"type" "activity_type" NOT NULL,
	"jump_url" text,
	"reward_points" text NOT NULL,
	"status" "activity_status" DEFAULT 'ongoing' NOT NULL,
	"sort" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "banners" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"image_url" text NOT NULL,
	"link_url" text NOT NULL,
	"sort" integer DEFAULT 0 NOT NULL,
	"status" "banner_status" DEFAULT 'active' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"sort" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exchange_orders" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_sn" varchar(32) NOT NULL,
	"user_id" varchar NOT NULL,
	"product_id" varchar NOT NULL,
	"product_name" text NOT NULL,
	"product_type" "product_type" NOT NULL,
	"point_cost" integer NOT NULL,
	"status" "order_status" DEFAULT 'pending_audit' NOT NULL,
	"delivery_info" jsonb NOT NULL,
	"logistics_info" jsonb,
	"delivery_proof" text,
	"admin_remark" text,
	"audit_time" timestamp,
	"delivery_time" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "exchange_orders_order_sn_unique" UNIQUE("order_sn")
);
--> statement-breakpoint
CREATE TABLE "point_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"type" "point_log_type" NOT NULL,
	"amount" integer NOT NULL,
	"balance_snapshot" integer NOT NULL,
	"related_id" varchar,
	"remark" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"main_image" text NOT NULL,
	"type" "product_type" NOT NULL,
	"price_points" integer NOT NULL,
	"stock" integer DEFAULT 0 NOT NULL,
	"description" text NOT NULL,
	"is_shelf" boolean DEFAULT true NOT NULL,
	"category_id" varchar,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sms_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"mobile" varchar(11) NOT NULL,
	"code" varchar(6) NOT NULL,
	"type" integer NOT NULL,
	"is_used" boolean DEFAULT false NOT NULL,
	"expire_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "subsidy_applications" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"activity_id" varchar NOT NULL,
	"activity_type" "activity_type" NOT NULL,
	"external_order_no" text,
	"proof_imgs" jsonb,
	"status" "application_status" DEFAULT 'pending' NOT NULL,
	"audit_points" integer,
	"audit_remark" text,
	"audit_time" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_addresses" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"receiver_name" text NOT NULL,
	"receiver_phone" varchar(11) NOT NULL,
	"region" text NOT NULL,
	"detail_address" text NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"mobile" varchar(11) NOT NULL,
	"nickname" text NOT NULL,
	"avatar" text,
	"email" text,
	"password" text NOT NULL,
	"point_balance" integer DEFAULT 0 NOT NULL,
	"status" "user_status" DEFAULT 'active' NOT NULL,
	"level" text DEFAULT '普通会员' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_mobile_unique" UNIQUE("mobile")
);
--> statement-breakpoint
ALTER TABLE "exchange_orders" ADD CONSTRAINT "exchange_orders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exchange_orders" ADD CONSTRAINT "exchange_orders_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "point_logs" ADD CONSTRAINT "point_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subsidy_applications" ADD CONSTRAINT "subsidy_applications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subsidy_applications" ADD CONSTRAINT "subsidy_applications_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_addresses" ADD CONSTRAINT "user_addresses_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;