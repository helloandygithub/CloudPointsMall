CREATE TYPE "public"."delivery_method" AS ENUM('express', 'email', 'auto');--> statement-breakpoint
CREATE TYPE "public"."delivery_status" AS ENUM('pending', 'processing', 'shipped', 'delivered', 'completed', 'failed', 'cancelled');--> statement-breakpoint
CREATE TABLE "delivery_orders" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"exchange_order_id" varchar NOT NULL,
	"user_id" varchar NOT NULL,
	"product_id" varchar NOT NULL,
	"order_sn" varchar(32) NOT NULL,
	"delivery_sn" varchar(32) NOT NULL,
	"product_name" text NOT NULL,
	"product_type" "product_type" NOT NULL,
	"delivery_method" "delivery_method" NOT NULL,
	"status" "delivery_status" DEFAULT 'pending' NOT NULL,
	"delivery_info" jsonb NOT NULL,
	"logistics_info" jsonb,
	"virtual_content" jsonb,
	"delivery_proof" text,
	"admin_remark" text,
	"user_remark" text,
	"failure_reason" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"processed_at" timestamp,
	"shipped_at" timestamp,
	"delivered_at" timestamp,
	"completed_at" timestamp,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "delivery_orders_delivery_sn_unique" UNIQUE("delivery_sn")
);
--> statement-breakpoint
CREATE TABLE "subsidy_activities" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"banner_img" text NOT NULL,
	"description" text NOT NULL,
	"subsidy_amount" numeric(10, 2) NOT NULL,
	"original_price" numeric(10, 2) NOT NULL,
	"subsidy_price" numeric(10, 2) NOT NULL,
	"category" text NOT NULL,
	"eligibility_rules" jsonb NOT NULL,
	"required_documents" jsonb NOT NULL,
	"application_deadline" timestamp,
	"max_participants" integer,
	"current_participants" integer DEFAULT 0 NOT NULL,
	"status" "activity_status" DEFAULT 'ongoing' NOT NULL,
	"sort" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "delivery_orders" ADD CONSTRAINT "delivery_orders_exchange_order_id_exchange_orders_id_fk" FOREIGN KEY ("exchange_order_id") REFERENCES "public"."exchange_orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "delivery_orders" ADD CONSTRAINT "delivery_orders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "delivery_orders" ADD CONSTRAINT "delivery_orders_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;