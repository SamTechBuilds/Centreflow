import {useState} from 'react';import {Link} from 'react-router-dom';import {CalendarClock,UserCheck,Plus,IndianRupee,CalendarCheck,ArrowRight,PartyPopper,MessageCircle,AlertTriangle,UserPlus} from 'lucide-react';
import {useApp} from '../store';import {Badge,Avatar,Stat,Empty,Progress,wa} from '../components/ui';import {today,inr,fshort,monthKey} from '../utils';import {followQueue,dues,batches,lowAttendance} from '../lib/insights';
import {EnquiryForm,LogFollowUp,ContactLinks,blankEnquiry} from './Enquiries';import {Enquiry} from '../types';
const TABS=[['overdue','Overdue'],['today','Due today'],['upcoming','Upcoming']] as const;
export default function Today(){
 const {db,upsert,toast,convert}=useApp();const t=today();const q=followQueue(db,t);
 const [tab,setTab]=useState<'overdue'|'today'|'upcoming'>(q.overdue.length?'overdue':q.today.length?'today':'upcoming');
 const [lg,setLg]=useState<Enquiry|null>(null);const [ne,setNe]=useState(false);
 const list=q[tab].slice(0,tab==='upcoming'?8:50);
 const hr=new Date().getHours();const hello=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
 const m=monthKey();const collected=db.payments.filter(p=>p.date.startsWith(m)).reduce((a,p)=>a+p.amount,0);
 const ds=dues(db);const outstanding=ds.reduce((a,x)=>a+x.bal,0);
 const bs=batches(db).filter(b=>b.active>0);const markedToday=(b:{batch:string;course:string})=>{const ids=db.students.filter(s=>s.batch===b.batch&&s.course===b.course&&s.status==='Active').map(s=>s.id);return{done:db.attendance.filter(a=>a.date===t&&ids.includes(a.studentId)).length,total:ids.length}};
 const unmarked=bs.filter(b=>{const x=markedToday(b);return x.done<x.total}).length;
 const adm=db.students.filter(s=>s.joined.startsWith(m)).length;const low=lowAttendance(db,75).slice(0,4);
 return <div className="space-y-6">
  <section className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-800 p-6 text-white shadow-lift sm:p-8">
   <svg aria-hidden className="absolute -right-10 -top-10 h-56 w-56 opacity-20" viewBox="0 0 200 200"><circle cx="100" cy="100" r="80" fill="none" stroke="#a3e8d6" strokeWidth="18"/><circle cx="150" cy="40" r="18" fill="#f6b545"/></svg>
   <p className="text-sm font-semibold text-brand-100">{new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</p>
   <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{hello} 👋</h1>
   <p className="mt-1 max-w-xl text-sm text-brand-100">{q.overdue.length+q.today.length?`${q.overdue.length+q.today.length} follow-up${q.overdue.length+q.today.length>1?'s':''} need a call today`:'No calls pending today'}{unmarked?` · ${unmarked} batch${unmarked>1?'es':''} still to mark`:''}.</p>
   <div className="relative mt-5 flex flex-wrap gap-2"><button className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-sm font-bold text-brand-700 shadow-sm hover:bg-brand-50" onClick={()=>setNe(true)}><Plus size={16}/>New enquiry</button>
    <Link to="/attendance" className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-sm font-bold text-white ring-1 ring-white/25 hover:bg-white/25"><CalendarCheck size={16}/>Mark attendance</Link>
    <Link to="/fees" className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-sm font-bold text-white ring-1 ring-white/25 hover:bg-white/25"><IndianRupee size={16}/>Record payment</Link></div>
  </section>
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
   <Stat label="Follow-ups due" value={q.overdue.length+q.today.length} sub={`${q.overdue.length} overdue`} icon={<CalendarClock size={16}/>} tone={q.overdue.length?'rose':'brand'}/>
   <Stat label="Admissions this month" value={adm} sub={`${db.students.filter(s=>s.status==='Active').length} active students`} icon={<UserPlus size={16}/>} tone="mint"/>
   <Stat label="Collected this month" value={inr(collected)} sub={`${db.payments.filter(p=>p.date.startsWith(m)).length} payments`} icon={<IndianRupee size={16}/>} tone="mint"/>
   <Stat label="Fees outstanding" value={inr(outstanding)} sub={`${ds.length} students`} icon={<AlertTriangle size={16}/>} tone="sun"/>
  </div>
  <div className="grid items-start gap-5 xl:grid-cols-[1.5fr_1fr]">
   <section className="card" aria-labelledby="fq"><div className="flex flex-wrap items-center justify-between gap-2"><div><h2 id="fq" className="card-t">Follow-up queue</h2><p className="card-s">Call, message or admit — straight from here.</p></div><Link to="/enquiries" className="text-sm font-semibold text-brand-700 hover:underline">All enquiries</Link></div>
    <div className="mt-4 flex gap-1.5 overflow-x-auto" role="tablist">{TABS.map(([k,l])=><button key={k} role="tab" aria-selected={tab===k} className={`chip shrink-0 ${tab===k?'chip-on':''}`} onClick={()=>setTab(k)}>{l} <span className="ml-1 opacity-75">{q[k].length}</span></button>)}</div>
    <ul className="mt-3 divide-y divide-paper-100">{list.map(e=><li key={e.id} className="flex flex-wrap items-center gap-3 py-3"><Avatar name={e.name}/><div className="min-w-0 flex-1"><p className="flex flex-wrap items-center gap-2 font-semibold">{e.name}<Badge t={e.status}/></p><p className="truncate text-xs text-ink-mute">{e.course} · {e.source} · {tab==='overdue'?`was due ${fshort(e.followUp)}`:tab==='upcoming'?`due ${fshort(e.followUp)}`:'due today'} · {e.staff.split(' ')[0]}</p>{e.notes&&<p className="mt-0.5 line-clamp-1 text-xs text-ink-soft">{e.notes.split('\n')[0]}</p>}</div>
     <div className="ml-auto flex items-center max-sm:-mt-1 max-sm:w-full max-sm:justify-end max-sm:border-t max-sm:border-paper-100 max-sm:pt-1.5"><ContactLinks e={e} centre={db.centre.name}/><button className="btn2 btn-s ml-1" onClick={()=>setLg(e)}><CalendarClock size={14}/>Log</button><button className="icon-btn !text-mint-600" aria-label={`Admit ${e.name}`} title="Admit" onClick={()=>convert(e)}><UserCheck size={16}/></button></div></li>)}</ul>
    {!list.length&&<Empty><PartyPopper className="mx-auto mb-2 text-mint-500" size={22}/>{tab==='upcoming'?'Nothing scheduled ahead.':'All caught up here.'}</Empty>}
    {q.unscheduled.length>0&&<p className="mt-3 rounded-2xl bg-sun-50 px-3 py-2 text-xs text-sun-600">{q.unscheduled.length} open enquir{q.unscheduled.length>1?'ies have':'y has'} no follow-up date. <Link className="font-bold underline" to="/enquiries">Schedule them</Link></p>}
   </section>
   <div className="space-y-5">
    <section className="card"><div className="flex items-center justify-between"><h2 className="card-t">Today's attendance</h2><Link to="/attendance" className="text-sm font-semibold text-brand-700 hover:underline">Open register</Link></div>
     <ul className="mt-3 space-y-3">{bs.map(b=>{const x=markedToday(b);const done=x.done>=x.total;return <li key={b.course+b.batch}><Link to={`/attendance?batch=${encodeURIComponent(b.batch)}`} className="group block"><div className="mb-1 flex items-center justify-between text-sm"><span className="font-semibold group-hover:text-brand-700">{b.batch}<span className="ml-1.5 text-xs font-normal text-ink-mute">{b.course}</span></span><span className={`text-xs font-bold ${done?'text-mint-600':'text-ink-mute'}`}>{done?'Done ✓':`${x.done}/${x.total}`}</span></div><Progress v={x.total?x.done/x.total*100:0} tone={done?'mint':'brand'}/></Link></li>})}</ul></section>
    <section className="card"><div className="flex items-center justify-between"><h2 className="card-t">Fee reminders</h2><Link to="/fees" className="text-sm font-semibold text-brand-700 hover:underline">All fees</Link></div>
     <ul className="mt-2 divide-y divide-paper-100">{ds.slice(0,5).map(({s,bal,paid})=><li key={s.id} className="flex items-center gap-3 py-2.5"><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{s.name}</p><div className="mt-1 flex items-center gap-2"><Progress v={paid/s.fee*100} tone="sun"/><span className="shrink-0 text-xs font-bold text-ink">{inr(bal)}</span></div></div><a className="icon-btn !text-mint-600" aria-label={`Send reminder to ${s.name}`} title="WhatsApp reminder" target="_blank" rel="noreferrer" href={wa(s.phone,`Hi ${s.name.split(' ')[0]}, a gentle reminder from ${db.centre.name}: ${inr(bal)} is pending for ${s.course}. Thank you!`)}><MessageCircle size={16}/></a></li>)}</ul>
     {!ds.length&&<Empty>Everyone is paid up.</Empty>}</section>
    {low.length>0&&<section className="card"><h2 className="card-t">Needs attention</h2><p className="card-s">Attendance below 75%</p><ul className="mt-2 space-y-1.5">{low.map(({s,p})=><li key={s.id} className="flex items-center justify-between text-sm"><span>{s.name} <span className="text-xs text-ink-mute">{s.batch}</span></span><b className="text-rose-600">{p}%</b></li>)}</ul><Link to="/students" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">View students <ArrowRight size={14}/></Link></section>}
   </div></div>
  {lg&&<LogFollowUp e={lg} onClose={()=>setLg(null)} onSave={x=>{upsert('enquiries',x);toast('Follow-up logged');setLg(null)}}/>}
  {ne&&<EnquiryForm init={blankEnquiry()} onClose={()=>setNe(false)} onSave={e=>{upsert('enquiries',e);toast('Enquiry saved');setNe(false)}}/>}
 </div>}
