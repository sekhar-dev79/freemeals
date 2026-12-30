'use client';

import { use } from 'react';
import { AdminGate } from '@/components/admin/AdminGate';
import { MealEditor } from '@/components/admin/MealEditor';

export default function EditMealPage({ params }: PageProps<'/admin/meals/[id]'>) {
  const { id } = use(params);
  return <AdminGate title="Edit listing">{(db) => <MealEditor db={db} id={id} />}</AdminGate>;
}
