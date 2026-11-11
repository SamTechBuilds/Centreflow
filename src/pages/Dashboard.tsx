import {Link} from 'react-router-dom';import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer,PieChart,Pie,Cell} from 'recharts';
import {useApp} from '../store';import {card,Badge} from '../components/ui';import {inr,today} from '../utils';import {STATUSES,COURSES} from '../seed';import {attPct} from './Students';
const COL=['#0ea5e9','#6366f1','#f59e0b','#0d9488','#10b981','#94a3b8'];
export default function Dashboard(){
 const {db,paid}=useApp();const t=today();const m=t.slice(0,7);
 const totalFee=db.students.reduce((a,s)=>a+s.fee,0);const collected=db.payments.reduce((a,p)=>a+p.amount,0);
 const ta=db.attendance.filter(a=>a.date===t);const pres=ta.filter(a=>a.status!=='Absent').length;
 const conv=db.enquiries.length?Math.round(db.enquiries.filter(e=>e.status==='Admitted').length/db.enquiries.length*100):0;
 const stats:[string,string|number][]=[['Total enquiries',db.enquiries.length],['New enquiries',db.enquiries.filter(e=>e.status==='New').length],['Admissions this month',db.students.filter(s=>s.joined.startsWith(m)).length],['Active students',db.students.filter(s=>s.status==='Active').length],['Fees collected',inr(collected)],['Pending fees',inr(totalFee-collected)],["Today's attendance",ta.length?`${pres}/${ta.length} present`:'Not marked'],['Conversion rate',conv+'%']];
 const months=Array.from({length:6},(_,i)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-5+i);const k=d.toISOString().slice(0,7);return{m:d.toLocaleString('en',{month:'short'}),n:db.students.filter(s=>s.joined.startsWith(k)).length}});
 const pie=STATUSES.map(s=>({name:s,value:db.enquiries.filter(e=>e.status===s).length})).filter(x=>x.value);
 const fu=db.enquiries.filter(e=>e.followUp&&e.status!=='Admitted'&&e.status!=='Not Interested').sort((a,b)=>a.followUp.localeCompare(b.followUp)).slice(0,5);
 const pays=[...db.payments].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);const sn=(id:string)=>db.students.find(s=>s.id===id)?.name||'—';
 void paid;const rev=Object.keys(COURSES).map(c=>({c:c.split(' ')[0],n:db.payments.filter(p=>db.students.find(s=>s.id===p.studentId)?.course===c).reduce((a,p)=>a+p.amount,0)}));
 const low=db.students.filter(s=>s.status==='Active'&&db.attendance.some(a=>a.studentId===s.id)).map(s=>({s,p:attPct(db,s.id)})).filter(x=>x.p<85).sort((a,b)=>a.p-b.p).slice(0,5);
 return <div className="space-y-6">
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map(([l,v])=><div key={l} className={card}><p className="text-xs font-medium text-slate-500">{l}</p><p className="mt-1 text-2xl font-bold text-teal-900">{v}</p></div>)}</div>
  <div className="grid gap-4 lg:grid-cols-2">
   <div className={card}><h3 className="mb-2 font-bold">Monthly admissions</h3><div className="h-56"><ResponsiveContainer><BarChart data={months}><XAxis dataKey="m"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="n" name="Admissions" fill="#0f766e" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></div>
   <div className={card}><h3 className="mb-2 font-bold">Enquiry status</h3><div className="h-56"><ResponsiveContainer><PieChart><Pie data={pie} dataKey="value" nameKey="name" outerRadius={80} label>{pie.map((p,i)=><Cell key={p.name} fill={COL[STATUSES.indexOf(p.name as any)]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div></div>
  </div>
  <div className="grid gap-4 lg:grid-cols-2">
   <div className={card}><h3 className="mb-2 font-bold">Fees collected by course</h3><div className="h-48"><ResponsiveContainer><BarChart data={rev}><XAxis dataKey="c"/><YAxis tickFormatter={(v:number)=>'₹'+v/1000+'k'}/><Tooltip formatter={(v:number)=>inr(v)}/><Bar dataKey="n" name="Collected" fill="#f59e0b" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></div>
   <div className={card}><h3 className="mb-2 font-bold">Low attendance (&lt;85%)</h3>{low.length?low.map(x=><div key={x.s.id} className="flex justify-between border-t border-stone-100 py-2 text-sm"><span>{x.s.name}<br/><span className="text-xs text-slate-500">{x.s.batch}</span></span><b className="text-rose-700">{x.p}%</b></div>):<p className="text-sm text-slate-500">Everyone is above 85% — nice.</p>}</div>
  </div>
  <div className="grid gap-4 lg:grid-cols-3">
   <div className={card}><h3 className="mb-2 font-bold">Recent enquiries</h3>{db.enquiries.slice(0,5).map(e=><div key={e.id} className="flex items-center justify-between border-t border-stone-100 py-2 text-sm"><span>{e.name}<br/><span className="text-xs text-slate-500">{e.course}</span></span><Badge t={e.status}/></div>)}<Link className="text-sm font-semibold text-teal-800" to="/enquiries">View all →</Link></div>
   <div className={card}><h3 className="mb-2 font-bold">Upcoming follow-ups</h3>{fu.length?fu.map(e=><div key={e.id} className="flex items-center justify-between border-t border-stone-100 py-2 text-sm"><span>{e.name}<br/><span className="text-xs text-slate-500">{e.followUp}</span></span>{e.followUp<t&&<Badge t="Overdue"/>}</div>):<p className="text-sm text-slate-500">No follow-ups scheduled.</p>}</div>
   <div className={card}><h3 className="mb-2 font-bold">Recent payments</h3>{pays.length?pays.map(p=><div key={p.id} className="flex justify-between border-t border-stone-100 py-2 text-sm"><span>{sn(p.studentId)}<br/><span className="text-xs text-slate-500">{p.date} · {p.method}</span></span><b>{inr(p.amount)}</b></div>):<p className="text-sm text-slate-500">No payments yet.</p>}</div>
  </div></div>}
