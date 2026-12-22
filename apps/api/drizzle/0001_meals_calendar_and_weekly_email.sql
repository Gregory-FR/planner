CREATE TABLE "meal" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"household_id" uuid NOT NULL,
	"name" text NOT NULL,
	"portions" integer NOT NULL,
	"ingredients" jsonb NOT NULL,
	"archived_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "planned_meal" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"household_id" uuid NOT NULL,
	"date" date NOT NULL,
	"portions" double precision NOT NULL,
	"meal_id" uuid,
	"name" text,
	"ingredients" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "planned_meal_saved_or_manual" CHECK (("planned_meal"."meal_id" is not null and "planned_meal"."name" is null and "planned_meal"."ingredients" is null)
        or ("planned_meal"."meal_id" is null and "planned_meal"."name" is not null and "planned_meal"."ingredients" is not null))
);
--> statement-breakpoint
CREATE TABLE "weekly_email" (
	"user_id" text NOT NULL,
	"week_start" date NOT NULL,
	CONSTRAINT "weekly_email_user_id_week_start_pk" PRIMARY KEY("user_id","week_start")
);
--> statement-breakpoint
ALTER TABLE "meal" ADD CONSTRAINT "meal_household_id_household_id_fk" FOREIGN KEY ("household_id") REFERENCES "public"."household"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "planned_meal" ADD CONSTRAINT "planned_meal_household_id_household_id_fk" FOREIGN KEY ("household_id") REFERENCES "public"."household"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "planned_meal" ADD CONSTRAINT "planned_meal_meal_id_meal_id_fk" FOREIGN KEY ("meal_id") REFERENCES "public"."meal"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "weekly_email" ADD CONSTRAINT "weekly_email_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "meal_household_id_idx" ON "meal" USING btree ("household_id");--> statement-breakpoint
CREATE INDEX "planned_meal_household_id_date_idx" ON "planned_meal" USING btree ("household_id","date");