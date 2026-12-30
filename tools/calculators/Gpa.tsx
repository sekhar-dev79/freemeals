'use client';

import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { SelectField, StartOver, Stats } from '@/components/tools/fields';
import { GRADE_SCALES, gradeAverage, type GradeScale } from '@/lib/processing/calculators';

interface Course { id: number; credits: string; grade: string }
interface Semester { id: number; courses: Course[] }
let nextId = 0;
const newCourse = (): Course => ({ id: nextId++, credits: '', grade: '' });
const newSemester = (): Semester => ({ id: nextId++, courses: [newCourse(), newCourse(), newCourse(), newCourse()] });

export default function Gpa() {
  const [scale, setScale] = useState<GradeScale>('ten');
  const [semesters, setSemesters] = useState<Semester[]>(() => [newSemester()]);
  const grades: Record<string, number> = GRADE_SCALES[scale].grades;
  const counted = (courses: Course[]) => courses.filter((c) => Number(c.credits) > 0 && c.grade in grades).map((c) => ({ credits: Number(c.credits), points: grades[c.grade]! }));
  const all = semesters.flatMap(({ courses }) => counted(courses));
  const show = (value?: number) => (value === undefined ? '–' : value.toFixed(2));
  const editSemester = (id: number, change: (courses: Course[]) => Course[]) => setSemesters(semesters.map((s) => (s.id === id ? { ...s, courses: change(s.courses) } : s)));
  return (
    <>
      <SelectField label="Grading scale" value={scale} onChange={(next) => { setScale(next); setSemesters(semesters.map((s) => ({ ...s, courses: s.courses.map((c) => ({ ...c, grade: '' })) }))); }} options={{ ten: GRADE_SCALES.ten.label, four: GRADE_SCALES.four.label }} />
      {semesters.map((semester, s) => (
        <fieldset className="panel" key={semester.id}>
          <legend className="visually-hidden">Semester {s + 1}</legend>
          <div className="section-head" style={{ margin: 0 }}>
            <h2>Semester {s + 1}</h2>
            <p>GPA <strong>{show(gradeAverage(counted(semester.courses)))}</strong></p>
          </div>
          <ul className="rows">
            {semester.courses.map((course, c) => {
              const set = (change: Partial<Course>) => editSemester(semester.id, (courses) => courses.map((other) => (other.id === course.id ? { ...other, ...change } : other)));
              const where = `subject ${c + 1}, semester ${s + 1}`;
              return (
                <li key={course.id}>
                  <span className="row-name">Subject {c + 1}</span>
                  <input className="input" type="number" inputMode="decimal" min={0} step="any" placeholder="Credits" aria-label={`Credits for ${where}`} value={course.credits} onChange={(event) => set({ credits: event.target.value })} />
                  <select className="input" aria-label={`Grade for ${where}`} value={course.grade} onChange={(event) => set({ grade: event.target.value })}>
                    <option value="">Grade</option>
                    {Object.entries(grades).map(([grade, points]) => <option key={grade} value={grade}>{grade} ({points})</option>)}
                  </select>
                  <button type="button" className="icon-button" aria-label={`Remove ${where}`} disabled={semester.courses.length === 1} onClick={() => editSemester(semester.id, (courses) => courses.filter((other) => other.id !== course.id))}><X /></button>
                </li>
              );
            })}
          </ul>
          <div className="button-row">
            <button type="button" className="button quiet" onClick={() => editSemester(semester.id, (courses) => [...courses, newCourse()])}><Plus size={20} aria-hidden="true" />Add subject</button>
            {semesters.length > 1 && <button type="button" className="button quiet" onClick={() => setSemesters(semesters.filter(({ id }) => id !== semester.id))}>Remove semester {s + 1}</button>}
          </div>
        </fieldset>
      ))}
      <Stats items={[[semesters.length > 1 ? 'Overall (CGPA)' : 'GPA', show(gradeAverage(all))], ['Total credits', all.reduce((sum, { credits }) => sum + credits, 0)]]} />
      <div className="button-row"><button type="button" className="button" onClick={() => setSemesters([...semesters, newSemester()])}><Plus size={20} aria-hidden="true" />Add semester</button><StartOver /></div>
    </>
  );
}
