CREATE TYPE "public"."class_status" AS ENUM('active', 'closed');--> statement-breakpoint
CREATE TABLE "class_enrollments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"class_id" uuid NOT NULL,
	"student_id" uuid NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	"left_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "classes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(20) NOT NULL,
	"name" varchar(255) NOT NULL,
	"academic_year" integer NOT NULL,
	"status" "class_status" DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "student_code_counters" (
	"year" integer PRIMARY KEY NOT NULL,
	"last_value" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "invite_codes" ADD COLUMN "class_id" uuid;--> statement-breakpoint
ALTER TABLE "class_enrollments" ADD CONSTRAINT "class_enrollments_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_enrollments" ADD CONSTRAINT "class_enrollments_student_id_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_class_enrollments_active_student" ON "class_enrollments" USING btree ("student_id") WHERE "class_enrollments"."left_at" is null;--> statement-breakpoint
CREATE INDEX "idx_class_enrollments_class_id" ON "class_enrollments" USING btree ("class_id");--> statement-breakpoint
CREATE INDEX "idx_class_enrollments_student_id" ON "class_enrollments" USING btree ("student_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_classes_academic_year_code" ON "classes" USING btree ("academic_year","code");--> statement-breakpoint
CREATE INDEX "idx_classes_academic_year" ON "classes" USING btree ("academic_year");--> statement-breakpoint
ALTER TABLE "invite_codes" ADD CONSTRAINT "invite_codes_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
-- Cấp lại Student Code theo định dạng VSAT-<năm đăng ký>-<STT> cho mọi Student hiện có.
-- Mã tự do cũ bị bỏ; STT đánh theo thứ tự tạo tài khoản trong từng năm (giờ Việt Nam).
INSERT INTO "student_profiles" ("user_id")
SELECT u."id" FROM "users" u
WHERE u."role" = 'student'
  AND NOT EXISTS (SELECT 1 FROM "student_profiles" sp WHERE sp."user_id" = u."id");--> statement-breakpoint
UPDATE "student_profiles" SET "student_code" = NULL;--> statement-breakpoint
UPDATE "student_profiles" sp
SET "student_code" = 'VSAT-' || r."year"::text || '-' || lpad(r."n"::text, 4, '0')
FROM (
  SELECT
    u."id" AS "user_id",
    extract(year FROM u."created_at" AT TIME ZONE 'Asia/Ho_Chi_Minh')::int AS "year",
    row_number() OVER (
      PARTITION BY extract(year FROM u."created_at" AT TIME ZONE 'Asia/Ho_Chi_Minh')
      ORDER BY u."created_at", u."id"
    ) AS "n"
  FROM "users" u
  WHERE u."role" = 'student'
) r
WHERE sp."user_id" = r."user_id";--> statement-breakpoint
INSERT INTO "student_code_counters" ("year", "last_value")
SELECT
  extract(year FROM u."created_at" AT TIME ZONE 'Asia/Ho_Chi_Minh')::int,
  count(*)::int
FROM "users" u
WHERE u."role" = 'student'
GROUP BY 1;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_student_profiles_student_code" ON "student_profiles" USING btree ("student_code");