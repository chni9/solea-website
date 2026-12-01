import type {PoolClient} from "pg";
import messagesEn from "@/messages/en.json";
import messagesFr from "@/messages/fr.json";

const copies = [
  ["fr", messagesFr.form],
  ["en", messagesEn.form],
] as const;

/** Fill the receipt wording once, when the form did not yet save requests. */
export async function ensureFormReceiptCopy(client: PoolClient) {
  for (const [locale, form] of copies) {
    await client.query(
      `UPDATE documents
       SET body = jsonb_set(
         jsonb_set(
           jsonb_set(body, '{form,saveFailed}', to_jsonb($2::text), true),
           '{form,privacy}', to_jsonb($3::text), true
         ),
         '{form,success}', to_jsonb($4::text), true
       ),
       updated_at = now()
       WHERE key = 'chrome'
         AND locale = $1
         AND COALESCE(body->'form'->>'saveFailed', '') = ''`,
      [locale, form.saveFailed, form.privacy, form.success],
    );
  }
}
