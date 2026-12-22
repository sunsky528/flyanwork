import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_gallery_item_frame" AS ENUM('auto', 'black', 'white', 'museum', 'oak', 'walnut', 'ebony', 'navy', 'red', 'silver', 'champagne', 'gold', 'float', 'oakfloat', 'canvas', 'linen', 'acrylic', 'glass', 'tape', 'pin', 'polaroid', 'clip', 'shadowbox', 'scroll');
  ALTER TABLE "works" ALTER COLUMN "frame" SET DATA TYPE text;
  ALTER TABLE "works" ALTER COLUMN "frame" SET DEFAULT 'auto'::text;
  DROP TYPE "public"."enum_works_frame";
  CREATE TYPE "public"."enum_works_frame" AS ENUM('auto', 'black', 'white', 'museum', 'oak', 'walnut', 'ebony', 'navy', 'red', 'silver', 'champagne', 'gold', 'float', 'oakfloat', 'canvas', 'linen', 'acrylic', 'glass', 'tape', 'pin', 'polaroid', 'clip', 'shadowbox', 'scroll');
  ALTER TABLE "works" ALTER COLUMN "frame" SET DEFAULT 'auto'::"public"."enum_works_frame";
  ALTER TABLE "works" ALTER COLUMN "frame" SET DATA TYPE "public"."enum_works_frame" USING "frame"::"public"."enum_works_frame";
  ALTER TABLE "case_sets" ALTER COLUMN "frame" SET DATA TYPE text;
  ALTER TABLE "case_sets" ALTER COLUMN "frame" SET DEFAULT 'auto'::text;
  DROP TYPE "public"."enum_case_sets_frame";
  CREATE TYPE "public"."enum_case_sets_frame" AS ENUM('auto', 'black', 'white', 'museum', 'oak', 'walnut', 'ebony', 'navy', 'red', 'silver', 'champagne', 'gold', 'float', 'oakfloat', 'canvas', 'linen', 'acrylic', 'glass', 'tape', 'pin', 'polaroid', 'clip', 'shadowbox', 'scroll');
  ALTER TABLE "case_sets" ALTER COLUMN "frame" SET DEFAULT 'auto'::"public"."enum_case_sets_frame";
  ALTER TABLE "case_sets" ALTER COLUMN "frame" SET DATA TYPE "public"."enum_case_sets_frame" USING "frame"::"public"."enum_case_sets_frame";
  ALTER TABLE "products" ALTER COLUMN "frame" SET DATA TYPE text;
  ALTER TABLE "products" ALTER COLUMN "frame" SET DEFAULT 'auto'::text;
  DROP TYPE "public"."enum_products_frame";
  CREATE TYPE "public"."enum_products_frame" AS ENUM('auto', 'black', 'white', 'museum', 'oak', 'walnut', 'ebony', 'navy', 'red', 'silver', 'champagne', 'gold', 'float', 'oakfloat', 'canvas', 'linen', 'acrylic', 'glass', 'tape', 'pin', 'polaroid', 'clip', 'shadowbox', 'scroll');
  ALTER TABLE "products" ALTER COLUMN "frame" SET DEFAULT 'auto'::"public"."enum_products_frame";
  ALTER TABLE "products" ALTER COLUMN "frame" SET DATA TYPE "public"."enum_products_frame" USING "frame"::"public"."enum_products_frame";
  ALTER TABLE "materials" ALTER COLUMN "frame" SET DATA TYPE text;
  ALTER TABLE "materials" ALTER COLUMN "frame" SET DEFAULT 'auto'::text;
  DROP TYPE "public"."enum_materials_frame";
  CREATE TYPE "public"."enum_materials_frame" AS ENUM('auto', 'black', 'white', 'museum', 'oak', 'walnut', 'ebony', 'navy', 'red', 'silver', 'champagne', 'gold', 'float', 'oakfloat', 'canvas', 'linen', 'acrylic', 'glass', 'tape', 'pin', 'polaroid', 'clip', 'shadowbox', 'scroll');
  ALTER TABLE "materials" ALTER COLUMN "frame" SET DEFAULT 'auto'::"public"."enum_materials_frame";
  ALTER TABLE "materials" ALTER COLUMN "frame" SET DATA TYPE "public"."enum_materials_frame" USING "frame"::"public"."enum_materials_frame";
  ALTER TABLE "site_settings_gallery_items" ADD COLUMN "frame" "enum_gallery_item_frame" DEFAULT 'auto';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "works" ALTER COLUMN "frame" SET DATA TYPE text;
  ALTER TABLE "works" ALTER COLUMN "frame" SET DEFAULT 'auto'::text;
  DROP TYPE "public"."enum_works_frame";
  CREATE TYPE "public"."enum_works_frame" AS ENUM('auto', 'black', 'white', 'oak', 'walnut', 'gold', 'float', 'canvas', 'acrylic', 'shadowbox', 'tape', 'clip', 'scroll');
  ALTER TABLE "works" ALTER COLUMN "frame" SET DEFAULT 'auto'::"public"."enum_works_frame";
  ALTER TABLE "works" ALTER COLUMN "frame" SET DATA TYPE "public"."enum_works_frame" USING "frame"::"public"."enum_works_frame";
  ALTER TABLE "case_sets" ALTER COLUMN "frame" SET DATA TYPE text;
  ALTER TABLE "case_sets" ALTER COLUMN "frame" SET DEFAULT 'auto'::text;
  DROP TYPE "public"."enum_case_sets_frame";
  CREATE TYPE "public"."enum_case_sets_frame" AS ENUM('auto', 'black', 'white', 'oak', 'walnut', 'gold', 'float', 'canvas', 'acrylic', 'shadowbox', 'tape', 'clip', 'scroll');
  ALTER TABLE "case_sets" ALTER COLUMN "frame" SET DEFAULT 'auto'::"public"."enum_case_sets_frame";
  ALTER TABLE "case_sets" ALTER COLUMN "frame" SET DATA TYPE "public"."enum_case_sets_frame" USING "frame"::"public"."enum_case_sets_frame";
  ALTER TABLE "products" ALTER COLUMN "frame" SET DATA TYPE text;
  ALTER TABLE "products" ALTER COLUMN "frame" SET DEFAULT 'auto'::text;
  DROP TYPE "public"."enum_products_frame";
  CREATE TYPE "public"."enum_products_frame" AS ENUM('auto', 'black', 'white', 'oak', 'walnut', 'gold', 'float', 'canvas', 'acrylic', 'shadowbox', 'tape', 'clip', 'scroll');
  ALTER TABLE "products" ALTER COLUMN "frame" SET DEFAULT 'auto'::"public"."enum_products_frame";
  ALTER TABLE "products" ALTER COLUMN "frame" SET DATA TYPE "public"."enum_products_frame" USING "frame"::"public"."enum_products_frame";
  ALTER TABLE "materials" ALTER COLUMN "frame" SET DATA TYPE text;
  ALTER TABLE "materials" ALTER COLUMN "frame" SET DEFAULT 'auto'::text;
  DROP TYPE "public"."enum_materials_frame";
  CREATE TYPE "public"."enum_materials_frame" AS ENUM('auto', 'black', 'white', 'oak', 'walnut', 'gold', 'float', 'canvas', 'acrylic', 'shadowbox', 'tape', 'clip', 'scroll');
  ALTER TABLE "materials" ALTER COLUMN "frame" SET DEFAULT 'auto'::"public"."enum_materials_frame";
  ALTER TABLE "materials" ALTER COLUMN "frame" SET DATA TYPE "public"."enum_materials_frame" USING "frame"::"public"."enum_materials_frame";
  ALTER TABLE "site_settings_gallery_items" DROP COLUMN "frame";
  DROP TYPE "public"."enum_gallery_item_frame";`)
}
