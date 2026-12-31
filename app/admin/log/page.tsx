'use client';

import { AdminGate } from '@/components/admin/AdminGate';
import { AuditLog } from '@/components/admin/AuditLog';

export default function AdminLogPage() {
  return <AdminGate title="Activity log">{(db) => <AuditLog db={db} />}</AdminGate>;
}
