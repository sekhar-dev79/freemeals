'use server';

import { z } from 'zod';
import { senderCode } from '@/lib/sender';
import { RestError, serverRpc } from '@/lib/supabase/rest';
import type { FormResult } from '@/lib/meals/actions';
import { fieldErrors } from '@/lib/meals/submission';
import { CONTACT_TOPICS } from './topics';

const schema = z.object({
  topic: z.enum(Object.keys(CONTACT_TOPICS) as [keyof typeof CONTACT_TOPICS], 'Choose what this is about.'),
  message: z.string().trim().min(10, 'Write a little more, so we can help.').max(3000, 'Keep this under 3000 characters.'),
  replyTo: z.string().trim().max(200, 'Keep this under 200 characters.').refine((text) => !text || text.length >= 5, 'Enter a full email address or phone number.'),
});
export type ContactField = keyof z.infer<typeof schema>;

export async function sendMessage(form: FormData): Promise<FormResult<ContactField>> {
  if (form.get('website')) return { ok: true };
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: 'Check the highlighted fields.', errors: fieldErrors(parsed.error) };
  try {
    await serverRpc('send_contact_message', { p_topic: parsed.data.topic, p_message: parsed.data.message, p_reply_to: parsed.data.replyTo, p_sender: await senderCode() });
    return { ok: true };
  } catch (error) {
    if (error instanceof RestError && error.code === 'PT429') return { ok: false, message: 'We have received several messages from your connection in the last hour. Please try again later.' };
    console.error('send_contact_message failed', error);
    return { ok: false, message: 'We could not send your message. It is still here, so please try again in a minute.' };
  }
}
