CREATE TABLE "doctors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" varchar(150) NOT NULL,
	"specialty" varchar(100) NOT NULL,
	"hospital" varchar(150),
	"experience" integer NOT NULL,
	"price" integer NOT NULL,
	"rating" integer DEFAULT 0,
	"image" text,
	"description" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
