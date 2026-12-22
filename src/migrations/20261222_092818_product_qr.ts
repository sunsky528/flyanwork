import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" ADD COLUMN "qr_code_id" integer;
  ALTER TABLE "products" ADD CONSTRAINT "products_qr_code_id_media_id_fk" FOREIGN KEY ("qr_code_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "products_qr_code_idx" ON "products" USING btree ("qr_code_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" DROP CONSTRAINT "products_qr_code_id_media_id_fk";
  
  DROP INDEX "products_qr_code_idx";
  ALTER TABLE "products" DROP COLUMN "qr_code_id";`)
}
