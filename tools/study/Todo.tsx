'use client';

import { Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { z } from 'zod';
import { Choices, TextField } from '@/components/tools/fields';
import { useStored } from '@/components/tools/useStored';

const schema = z.array(z.object({ id: z.string(), text: z.string(), due: z.string(), done: z.boolean() }));
type Task = z.infer<typeof schema>[number];
const NONE: Task[] = [];
const parse = (data: unknown) => schema.parse(data);
const shortDate = (date: string) => new Date(`${date}T00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
const localToday = () => new Date().toLocaleDateString('en-CA');

export default function Todo() {
  const [tasks, setTasks] = useStored<Task[]>('todo', NONE, parse);
  const [text, setText] = useState('');
  const [due, setDue] = useState('');
  const [show, setShow] = useState<'open' | 'all' | 'done'>('open');
  if (!tasks) return <p role="status">Loading your list…</p>;
  function add(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    setTasks((all) => [...all, { id: crypto.randomUUID(), text: text.trim().slice(0, 300), due, done: false }]);
    setText('');
    setDue('');
  }
  const left = tasks.filter(({ done }) => !done).length;
  const today = localToday();
  // Dated tasks first, soonest at the top. The rest keep the order they were added in.
  const shown = tasks.filter(({ done }) => show === 'all' || done === (show === 'done')).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
  return (
    <>
      <form className="inline-form" onSubmit={add}>
        <TextField label="New task" value={text} onChange={setText} maxLength={300} placeholder="Finish physics worksheet" />
        <TextField label="Due (optional)" type="date" value={due} onChange={setDue} />
        <button className="button" disabled={!text.trim()}><Plus size={20} aria-hidden="true" />Add</button>
      </form>
      <Choices label="Show" value={show} onChange={setShow} options={{ open: 'To do', done: 'Done', all: 'All' }} />
      <p role="status">{left === 0 ? 'Nothing left to do.' : `${left} ${left === 1 ? 'task' : 'tasks'} left.`}</p>
      <ul className="file-queue">
        {shown.map((task) => (
          <li key={task.id}>
            <label className="check file-name"><input type="checkbox" checked={task.done} onChange={() => setTasks((all) => all.map((other) => (other.id === task.id ? { ...other, done: !other.done } : other)))} /><span className={task.done ? 'done' : undefined}>{task.text}{task.due && <span className={!task.done && task.due < today ? 'error' : 'muted'}> {!task.done && task.due < today ? 'Late, was due' : 'Due'} {task.due === today ? 'today' : shortDate(task.due)}</span>}</span></label>
            <button type="button" className="icon-button" aria-label={`Delete ${task.text}`} onClick={() => setTasks((all) => all.filter(({ id }) => id !== task.id))}><Trash2 size={20} /></button>
          </li>
        ))}
      </ul>
      {tasks.some(({ done }) => done) && <div><button type="button" className="button quiet" onClick={() => setTasks((all) => all.filter(({ done }) => !done))}>Clear finished tasks</button></div>}
      <p className="hint">Your list is kept in this browser only.</p>
    </>
  );
}
