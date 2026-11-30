ALTER TABLE "suppliers" ADD COLUMN "pay_provider" text;--> statement-breakpoint
ALTER TABLE "suppliers" ADD COLUMN "pay_credentials" text;--> statement-breakpoint
ALTER TABLE "suppliers" ADD COLUMN "pay_account_label" text;--> statement-breakpoint
ALTER TABLE "resellers" ADD COLUMN "zip_code" text;--> statement-breakpoint
ALTER TABLE "resellers" ADD COLUMN "address" text;--> statement-breakpoint
ALTER TABLE "resellers" ADD COLUMN "address_number" text;--> statement-breakpoint
ALTER TABLE "resellers" ADD COLUMN "neighborhood" text;--> statement-breakpoint
CREATE TABLE "pix_charges" (
	"id" text PRIMARY KEY NOT NULL,
	"supplier_id" text NOT NULL,
	"reseller_id" text NOT NULL,
	"amount" integer NOT NULL,
	"provider" text NOT NULL,
	"provider_ref" text,
	"pix_code" text,
	"status" text DEFAULT 'PENDING' NOT NULL,
	"expires_at" timestamp with time zone,
	"paid_at" timestamp with time zone,
	"checked_at" timestamp with time zone,
	"deposit_id" text,
	"paid_orders" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint
ALTER TABLE "pix_charges" ADD CONSTRAINT "pix_charges_supplier_id_suppliers_id_fk" FOREIGN KEY ("supplier_id") REFERENCES "public"."suppliers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pix_charges" ADD CONSTRAINT "pix_charges_reseller_id_resellers_id_fk" FOREIGN KEY ("reseller_id") REFERENCES "public"."resellers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pix_charges" ADD CONSTRAINT "pix_charges_deposit_id_deposits_id_fk" FOREIGN KEY ("deposit_id") REFERENCES "public"."deposits"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pix_charges_ref_idx" ON "pix_charges" USING btree ("provider","provider_ref");--> statement-breakpoint
CREATE INDEX "pix_charges_reseller_idx" ON "pix_charges" USING btree ("reseller_id","created_at");--> statement-breakpoint
ALTER TABLE public.pix_charges ENABLE ROW LEVEL SECURITY;
