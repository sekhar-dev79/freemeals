'use client';

import { AdminGate } from '@/components/admin/AdminGate';
import { TwoStep } from '@/components/admin/TwoStep';

export default function AdminSecurityPage() {
  return <AdminGate title="Security">{(db) => <TwoStep db={db} />}</AdminGate>;
}
