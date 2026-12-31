'use client';

import { AdminGate } from '@/components/admin/AdminGate';
import { MealReview } from '@/components/admin/MealReview';

export default function AdminPage() {
  return <AdminGate title="Review meals">{(db) => <MealReview db={db} />}</AdminGate>;
}
