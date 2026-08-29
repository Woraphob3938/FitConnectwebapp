CREATE TYPE "public"."activity_type" AS ENUM('walk', 'run', 'cycle');--> statement-breakpoint
CREATE TABLE "activities" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "activities_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"profile_id" text NOT NULL,
	"type" "activity_type" NOT NULL,
	"title" text,
	"note" text,
	"route" jsonb NOT NULL,
	"distance_m" integer NOT NULL,
	"duration_s" integer NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"ended_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "activities_time_order" CHECK ("activities"."ended_at" > "activities"."started_at"),
	CONSTRAINT "activities_distance_nonnegative" CHECK ("activities"."distance_m" >= 0),
	CONSTRAINT "activities_duration_nonnegative" CHECK ("activities"."duration_s" >= 0),
	CONSTRAINT "activities_title_len" CHECK ("activities"."title" IS NULL OR char_length("activities"."title") BETWEEN 1 AND 120),
	CONSTRAINT "activities_note_len" CHECK ("activities"."note" IS NULL OR char_length("activities"."note") <= 2000),
	CONSTRAINT "activities_route_shape" CHECK (jsonb_typeof("activities"."route") = 'array' AND jsonb_array_length("activities"."route") BETWEEN 2 AND 20000)
);
--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "activities_profile_started_idx" ON "activities" USING btree ("profile_id","started_at" DESC NULLS LAST);