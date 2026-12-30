'use client';

import { AdminGate } from '@/components/admin/AdminGate';
import { ReportList } from '@/components/admin/ReportList';

export default function AdminReportsPage() {
  return <AdminGate title="Reported problems">{(db) => <ReportList db={db} />}</AdminGate>;
}
