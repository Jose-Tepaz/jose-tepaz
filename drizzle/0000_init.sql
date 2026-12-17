CREATE TABLE "resource_events" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"resource_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"src" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "resource_events_kind_check" CHECK ("resource_events"."kind" in ('view','download','copy','click'))
);
--> statement-breakpoint
CREATE TABLE "resources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"body_md" text,
	"type" text NOT NULL,
	"file_url" text,
	"prompt_text" text,
	"external_url" text,
	"install_command" text,
	"cover_image_url" text,
	"tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "resources_slug_unique" UNIQUE("slug"),
	CONSTRAINT "resources_type_check" CHECK ("resources"."type" in ('skill','file','prompt','link')),
	CONSTRAINT "resources_status_check" CHECK ("resources"."status" in ('draft','published')),
	CONSTRAINT "resources_payload_check" CHECK (("resources"."type" in ('skill','file') and "resources"."file_url" is not null)
        or ("resources"."type" = 'prompt' and "resources"."prompt_text" is not null)
        or ("resources"."type" = 'link' and "resources"."external_url" is not null))
);
--> statement-breakpoint
ALTER TABLE "resource_events" ADD CONSTRAINT "resource_events_resource_id_resources_id_fk" FOREIGN KEY ("resource_id") REFERENCES "public"."resources"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "resource_events_resource_idx" ON "resource_events" USING btree ("resource_id");