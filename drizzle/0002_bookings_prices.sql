CREATE TABLE "bookings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"number" integer GENERATED ALWAYS AS IDENTITY (sequence name "bookings_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1001 CACHE 1),
	"status" text DEFAULT 'requested' NOT NULL,
	"source" text DEFAULT 'website' NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text,
	"email" text,
	"phone" text,
	"street" text,
	"postcode" text,
	"city" text,
	"service_id" uuid,
	"service_title" text,
	"lines" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"estimate_cents" integer DEFAULT 0 NOT NULL,
	"vat_rate" smallint DEFAULT 21 NOT NULL,
	"preferred_period" text,
	"message" text,
	"scheduled_start" date,
	"scheduled_end" date,
	"final_price_cents" integer,
	"internal_notes" text DEFAULT '' NOT NULL,
	"is_read" boolean DEFAULT false NOT NULL,
	"notified_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bookings_status" CHECK ("bookings"."status" in ('requested', 'scheduled', 'done', 'cancelled')),
	CONSTRAINT "bookings_source" CHECK ("bookings"."source" in ('website', 'cms')),
	CONSTRAINT "bookings_dates" CHECK ("bookings"."scheduled_end" is null or "bookings"."scheduled_end" >= "bookings"."scheduled_start"),
	CONSTRAINT "bookings_scheduled_has_date" CHECK ("bookings"."status" <> 'scheduled' or "bookings"."scheduled_start" is not null)
);
--> statement-breakpoint
CREATE TABLE "price_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"service_id" uuid,
	"label" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"unit" text DEFAULT 'm2' NOT NULL,
	"unit_price_cents" integer NOT NULL,
	"min_quantity" integer DEFAULT 1 NOT NULL,
	"max_quantity" integer DEFAULT 1000 NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "price_items_unit" CHECK ("price_items"."unit" in ('m2', 'm', 'stuk', 'uur', 'forfait')),
	CONSTRAINT "price_items_price" CHECK ("price_items"."unit_price_cents" >= 0),
	CONSTRAINT "price_items_quantity" CHECK ("price_items"."min_quantity" >= 0 and "price_items"."max_quantity" >= "price_items"."min_quantity")
);
--> statement-breakpoint
ALTER TABLE "settings" ADD COLUMN "calculator" jsonb DEFAULT '{"vatRate":21,"minimumCents":0,"travelCents":0,"marginPercent":15,"intro":"","disclaimer":""}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "submissions" ADD COLUMN "archived_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "price_items" ADD CONSTRAINT "price_items_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "bookings_number_idx" ON "bookings" USING btree ("number");--> statement-breakpoint
CREATE INDEX "bookings_status_idx" ON "bookings" USING btree ("status");--> statement-breakpoint
CREATE INDEX "bookings_scheduled_idx" ON "bookings" USING btree ("scheduled_start");--> statement-breakpoint
CREATE INDEX "bookings_created_idx" ON "bookings" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "price_items_service_idx" ON "price_items" USING btree ("service_id");--> statement-breakpoint
-- updated_at trigger (0001_triggers.sql): price_items counts for the publish banner; bookings
-- only uses it to show when a booking last changed.
CREATE TRIGGER price_items_set_updated_at BEFORE UPDATE ON price_items FOR EACH ROW EXECUTE FUNCTION set_updated_at();--> statement-breakpoint
CREATE TRIGGER bookings_set_updated_at BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION set_updated_at();