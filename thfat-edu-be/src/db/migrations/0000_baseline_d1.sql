CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`firebase_uid` text,
	`email` text NOT NULL,
	`full_name` text NOT NULL,
	`avatar_url` text,
	`gender` text,
	`role` text DEFAULT 'student' NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer,
	CONSTRAINT "ck_users_role" CHECK("users"."role" in ('student', 'teacher', 'admin')),
	CONSTRAINT "ck_users_gender" CHECK("users"."gender" in ('male', 'female', 'other'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_firebase_uid_unique` ON `users` (`firebase_uid`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE TABLE `student_profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`student_code` text,
	`grade` text,
	`school_name` text,
	`date_of_birth` text,
	`parent_phone` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `student_profiles_user_id_unique` ON `student_profiles` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_student_profiles_student_code` ON `student_profiles` (`student_code`);--> statement-breakpoint
CREATE TABLE `teacher_profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`teacher_code` text,
	`department` text,
	`bio` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `teacher_profiles_user_id_unique` ON `teacher_profiles` (`user_id`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`session_token` text NOT NULL,
	`user_agent` text,
	`ip_address` text,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sessions_session_token_unique` ON `sessions` (`session_token`);--> statement-breakpoint
CREATE INDEX `idx_sessions_user_id` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE INDEX `idx_sessions_expires_at` ON `sessions` (`expires_at`);--> statement-breakpoint
CREATE TABLE `quiz_code_counters` (
	`id` integer PRIMARY KEY NOT NULL,
	`last_value` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `quiz_questions` (
	`id` text PRIMARY KEY NOT NULL,
	`section_id` text NOT NULL,
	`order_index` integer DEFAULT 0 NOT NULL,
	`context_content` text NOT NULL,
	`image_url` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`section_id`) REFERENCES `quiz_sections`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_quiz_questions_section_id` ON `quiz_questions` (`section_id`);--> statement-breakpoint
CREATE TABLE `quiz_sections` (
	`id` text PRIMARY KEY NOT NULL,
	`quiz_id` text NOT NULL,
	`section_type` text NOT NULL,
	`title` text NOT NULL,
	`order_index` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`quiz_id`) REFERENCES `quizzes`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "ck_quiz_sections_section_type" CHECK("quiz_sections"."section_type" in ('true_false', 'group_mcq', 'matching', 'short_answer'))
);
--> statement-breakpoint
CREATE INDEX `idx_quiz_sections_quiz_id` ON `quiz_sections` (`quiz_id`);--> statement-breakpoint
CREATE TABLE `quiz_sub_items` (
	`id` text PRIMARY KEY NOT NULL,
	`question_id` text NOT NULL,
	`order_index` integer DEFAULT 0 NOT NULL,
	`label` text NOT NULL,
	`content` text NOT NULL,
	`options` text,
	`correct_answer` text,
	`acceptable_answers` text,
	`points` real DEFAULT '1.50' NOT NULL,
	`explanation` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`question_id`) REFERENCES `quiz_questions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_quiz_sub_items_question_id` ON `quiz_sub_items` (`question_id`);--> statement-breakpoint
CREATE TABLE `quizzes` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`duration_minutes` integer DEFAULT 50 NOT NULL,
	`total_points` real DEFAULT '150.00' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`pdf_url` text,
	`max_attempts` integer,
	`score_policy` text,
	`cooldown_minutes` integer,
	`show_score_immediately` integer,
	`show_explanation_policy` text,
	`created_by` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "ck_quizzes_status" CHECK("quizzes"."status" in ('draft', 'published', 'archived'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `quizzes_code_unique` ON `quizzes` (`code`);--> statement-breakpoint
CREATE TABLE `exam_answers` (
	`id` text PRIMARY KEY NOT NULL,
	`attempt_id` text NOT NULL,
	`sub_item_id` text NOT NULL,
	`selected_answer` text,
	`is_correct` integer,
	`points_earned` real DEFAULT '0.00',
	`is_flagged` integer DEFAULT false NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`attempt_id`) REFERENCES `exam_attempts`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`sub_item_id`) REFERENCES `quiz_sub_items`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_exam_answers_attempt_sub_item` ON `exam_answers` (`attempt_id`,`sub_item_id`);--> statement-breakpoint
CREATE INDEX `idx_exam_answers_sub_item_id` ON `exam_answers` (`sub_item_id`);--> statement-breakpoint
CREATE TABLE `exam_attempts` (
	`id` text PRIMARY KEY NOT NULL,
	`quiz_id` text NOT NULL,
	`user_id` text NOT NULL,
	`started_at` integer NOT NULL,
	`submitted_at` integer,
	`status` text DEFAULT 'in_progress' NOT NULL,
	`score` real,
	`total_answered` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`quiz_id`) REFERENCES `quizzes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "ck_exam_attempts_status" CHECK("exam_attempts"."status" in ('in_progress', 'submitted', 'abandoned'))
);
--> statement-breakpoint
CREATE INDEX `idx_exam_attempts_quiz_user` ON `exam_attempts` (`quiz_id`,`user_id`);--> statement-breakpoint
CREATE INDEX `idx_exam_attempts_user_id` ON `exam_attempts` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_exam_attempts_one_in_progress` ON `exam_attempts` (`quiz_id`,`user_id`) WHERE "exam_attempts"."status" = 'in_progress';--> statement-breakpoint
CREATE TABLE `system_settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL,
	`category` text NOT NULL,
	`description` text,
	`updated_by` text,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE TABLE `article_categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`description` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `article_categories_slug_unique` ON `article_categories` (`slug`);--> statement-breakpoint
CREATE TABLE `articles` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`slug` text NOT NULL,
	`excerpt` text,
	`thumbnail_url` text,
	`content` text NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`category_id` text,
	`author_id` text,
	`published_at` integer,
	`view_count` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `article_categories`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "ck_articles_status" CHECK("articles"."status" in ('draft', 'published', 'archived'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `articles_slug_unique` ON `articles` (`slug`);--> statement-breakpoint
CREATE TABLE `invite_codes` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`note` text,
	`expires_at` integer NOT NULL,
	`revoked_at` integer,
	`used_at` integer,
	`used_by_user_id` text,
	`created_by_id` text,
	`class_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`used_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`created_by_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `invite_codes_code_unique` ON `invite_codes` (`code`);--> statement-breakpoint
CREATE INDEX `idx_invite_codes_created_at` ON `invite_codes` (`created_at`);--> statement-breakpoint
CREATE TABLE `class_enrollments` (
	`id` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`student_id` text NOT NULL,
	`joined_at` integer NOT NULL,
	`left_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`student_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_class_enrollments_active_student` ON `class_enrollments` (`student_id`) WHERE "class_enrollments"."left_at" is null;--> statement-breakpoint
CREATE INDEX `idx_class_enrollments_class_id` ON `class_enrollments` (`class_id`);--> statement-breakpoint
CREATE INDEX `idx_class_enrollments_student_id` ON `class_enrollments` (`student_id`);--> statement-breakpoint
CREATE TABLE `class_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`day_of_week` integer NOT NULL,
	`start_time` text NOT NULL,
	`end_time` text NOT NULL,
	`location` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_class_sessions_class_id` ON `class_sessions` (`class_id`);--> statement-breakpoint
CREATE TABLE `class_teachers` (
	`id` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`teacher_id` text NOT NULL,
	`role` text DEFAULT 'lead' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`teacher_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "ck_class_teachers_role" CHECK("class_teachers"."role" in ('lead', 'assistant'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_class_teachers_class_teacher` ON `class_teachers` (`class_id`,`teacher_id`);--> statement-breakpoint
CREATE INDEX `idx_class_teachers_teacher_id` ON `class_teachers` (`teacher_id`);--> statement-breakpoint
CREATE TABLE `classes` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`name` text NOT NULL,
	`academic_year` integer NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "ck_classes_status" CHECK("classes"."status" in ('active', 'closed'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_classes_academic_year_code` ON `classes` (`academic_year`,`code`);--> statement-breakpoint
CREATE INDEX `idx_classes_academic_year` ON `classes` (`academic_year`);--> statement-breakpoint
CREATE TABLE `student_code_counters` (
	`year` integer PRIMARY KEY NOT NULL,
	`last_value` integer DEFAULT 0 NOT NULL
);
