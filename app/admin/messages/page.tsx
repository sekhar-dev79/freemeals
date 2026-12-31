'use client';

import { AdminGate } from '@/components/admin/AdminGate';
import { MessageList } from '@/components/admin/MessageList';

export default function AdminMessagesPage() {
  return <AdminGate title="Messages">{(db) => <MessageList db={db} />}</AdminGate>;
}
