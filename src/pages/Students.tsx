import {useState} from 'react';import {Plus,Eye,Pencil,Trash2} from 'lucide-react';
import {useApp} from '../store';import {Modal,Field,Confirm,Badge,Table,btn,btn2,inp} from '../components/ui';import {COURSES} from '../seed';import {Student} from '../types';import {today,uid,inr} from '../utils';
export const attPct=(db:any,id:string)=>{const a=db.attendance.filter((x:any)=>x.studentId===id);return a.length?Math.round(a.filter((x:any)=>x.status!=='Absent').length/a.length*100):0};
function Form({init,onSave,onClose}:{init:Student;onSave:(s:Student)=>void;onClose:()=>void}){
 const [v,setV]=useState(init);const [er,setEr]=useState<Record<string,string>>({});const set=(k:keyof Student,x:string)=>setV({...v,[k]:x});
 const pick=(c:string)=>setV({...v,course:c,batch:c?COURSES[c].batches[0]:'',fee:c?COURSES[c].fee:0});
 const go=()=>{const e:Record<string,string>={};if(!v.name.trim())e.name='Required';if(!/^\d{10}$/.test(v.phone))e.phone='10-digit phone';if(!v.course)e.course='Required';setEr(e);if(!Object.keys(e).length)onSave(v)};
 return <Modal title={init.name?'Edit student':'Register student'} onClose={onClose}><div className="grid gap-3 sm:grid-cols-2">
  <Field label="Name *" err={er.name}><input className={inp} value={v.name} onChange={e=>set('name',e.target.value)}/></Field>
  <Field label="Phone *" err={er.phone}><input className={inp} value={v.phone} onChange={e=>set('phone',e.target.value)}/></Field>
  <Field label="Email"><input className={inp} value={v.email} onChange={e=>set('email',e.target.value)}/></Field>
  <Field label="Course *" err={er.course}><select className={inp} value={v.course} onChange={e=>pick(e.target.value)}><option value="">Select…</option>{Object.keys(COURSES).map(c=><option key={c}>{c}</option>)}</select></Field>
  <Field label="Batch"><select className={inp} value={v.batch} onChange={e=>set('batch',e.target.value)}>{(v.course?COURSES[v.course].batches:[]).map(b=><option key={b}>{b}</option>)}</select></Field>
  <Field label="Joining date"><input type="date" className={inp} value={v.joined} onChange={e=>set('joined',e.target.value)}/></Field>
  <Field label="Status"><select className={inp} value={v.status} onChange={e=>set('status',e.target.value)}>{['Active','Inactive','Completed'].map(s=><option key={s}>{s}</option>)}</select></Field>
  <Field label="Course fee (₹)"><input type="number" className={inp} value={v.fee} onChange={e=>setV({...v,fee:+e.target.value})}/></Field>
 </div><div className="mt-4 flex justify-end gap-2"><button className={btn2} onClick={onClose}>Cancel</button><button className={btn} onClick={go}>Save</button></div></Modal>}
export default function Students(){
 const {db,saveStudent,removeStudent,toast,paid,feeStatus}=useApp();const [q,setQ]=useState('');const [st,setSt]=useState('');const [co,setCo]=useState('');
 const [edit,setEdit]=useState<Student|null>(null);const [view,setView]=useState<Student|null>(null);const [del,setDel]=useState<Student|null>(null);
 const rows=db.students.filter(s=>(s.name+s.phone+s.sid).toLowerCase().includes(q.toLowerCase())&&(!st||s.status===st)&&(!co||s.course===co));
 const blank=():Student=>({id:uid(),sid:'',name:'',phone:'',email:'',course:'',batch:'',joined:today(),status:'Active',fee:0,log:[]});
 return <div className="space-y-4">
  <div className="flex flex-wrap items-center gap-2"><input aria-label="Search" placeholder="Search name, phone or ID…" className={inp+' !w-60'} value={q} onChange={e=>setQ(e.target.value)}/>
   <select aria-label="Status" className={inp+' !w-auto'} value={st} onChange={e=>setSt(e.target.value)}><option value="">All statuses</option>{['Active','Inactive','Completed'].map(s=><option key={s}>{s}</option>)}</select>
   <select aria-label="Course" className={inp+' !w-auto'} value={co} onChange={e=>setCo(e.target.value)}><option value="">All courses</option>{Object.keys(COURSES).map(s=><option key={s}>{s}</option>)}</select>
   <button className={btn+' ml-auto'} onClick={()=>setEdit(blank())}><Plus size={16}/>Register student</button></div>
  <Table rows={rows} empty="No students found." cols={[{h:'ID',r:s=>s.sid,s:s=>s.sid},{h:'Name',r:s=><b>{s.name}</b>,s:s=>s.name},{h:'Course',r:s=>s.course,s:s=>s.course},{h:'Batch',r:s=>s.batch},{h:'Joined',r:s=>s.joined,s:s=>s.joined},{h:'Status',r:s=><Badge t={s.status}/>,s:s=>s.status},
   {h:'Actions',r:s=><div className="flex gap-2"><button aria-label="View" onClick={()=>setView(s)}><Eye size={16}/></button><button aria-label="Edit" onClick={()=>setEdit(s)}><Pencil size={16}/></button><button aria-label="Delete" className="text-red-600" onClick={()=>setDel(s)}><Trash2 size={16}/></button></div>}]}/>
  {edit&&<Form init={edit} onClose={()=>setEdit(null)} onSave={s=>{if(saveStudent(s))setEdit(null)}}/>}
  {view&&<Modal title={`${view.name} · ${view.sid}`} onClose={()=>setView(null)}><div className="space-y-3 text-sm"><p>{view.course} · {view.batch} · joined {view.joined}</p><p>{view.phone} · {view.email||'no email'}</p>
   <p>Fees: {inr(paid(view.id))} of {inr(view.fee)} <Badge t={feeStatus(view)}/> · Attendance: <b>{attPct(db,view.id)}%</b></p>
   <h3 className="font-bold">Activity history</h3>{view.log.map((l,i)=><p key={i} className="border-t py-1">{l.d} — {l.t}</p>)}
   {db.payments.filter(p=>p.studentId===view.id).map(p=><p key={p.id} className="border-t py-1">{p.date} — Paid {inr(p.amount)} ({p.method})</p>)}
   <h3 className="font-bold">Recent attendance</h3><div className="flex flex-wrap gap-1">{db.attendance.filter(a=>a.studentId===view.id).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,14).map(a=><span key={a.id} title={a.date}><Badge t={a.status}/></span>)}</div></div></Modal>}
  {del&&<Confirm msg={`Delete ${del.name}? Their payments and attendance will also be removed.`} onNo={()=>setDel(null)} onYes={()=>{removeStudent(del.id);toast('Student deleted');setDel(null)}}/>}
 </div>}
