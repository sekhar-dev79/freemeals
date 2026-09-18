import { useEffect,useState } from 'react';
import { Flag } from 'lucide-react';
import { supabase } from './supabase';
type Summary={reason:string;report_count:number};
const labels:Record<string,string>={wrong_location:'Wrong location',wrong_time:'Wrong date or time',not_happening:'No longer happening',does_not_exist:'Event may not exist',duplicate:'Duplicate listing',misleading:'Misleading or spam',other:'Other concern'};
export function PublicMealReports({mealId}:{mealId:string}){const [reports,setReports]=useState<Summary[]>([]);useEffect(()=>{supabase?.rpc('get_public_meal_report_summary',{target_meal_id:mealId}).then(({data})=>setReports((data||[]) as Summary[]))},[mealId]);if(reports.length===0)return null;const total=reports.reduce((sum,item)=>sum+Number(item.report_count),0);return <section className="public-report-summary"><div><Flag size={17}/><strong>Community reports</strong></div><p>{total} report{total!==1?'s':''} about this listing. Check details before travelling.</p><ul>{reports.map(report=><li key={report.reason}>{labels[report.reason]||report.reason}: {report.report_count}</li>)}</ul></section>}
