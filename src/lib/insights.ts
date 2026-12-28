import {DB,Enquiry,Student} from '../types';
export const OPEN=(e:Enquiry)=>e.status!=='Admitted'&&e.status!=='Not Interested';
export const paidOf=(db:DB,sid:string)=>db.payments.filter(p=>p.studentId===sid).reduce((a,p)=>a+p.amount,0);
export const balanceOf=(db:DB,s:Student)=>Math.max(0,s.fee-paidOf(db,s.id));
export function attPct(db:DB,sid:string,from?:string,to?:string){const a=db.attendance.filter(x=>x.studentId===sid&&(!from||x.date>=from)&&(!to||x.date<=to));return a.length?Math.round(a.filter(x=>x.status!=='Absent').length/a.length*100):null}
/** Follow-up queue split by when it is due. */
export function followQueue(db:DB,t:string){const open=db.enquiries.filter(e=>OPEN(e)&&e.followUp);
 const by=(a:Enquiry,b:Enquiry)=>a.followUp.localeCompare(b.followUp);
 return{overdue:open.filter(e=>e.followUp<t).sort(by),today:open.filter(e=>e.followUp===t).sort(by),upcoming:open.filter(e=>e.followUp>t).sort(by),unscheduled:db.enquiries.filter(e=>OPEN(e)&&!e.followUp)}}
/** Enquiry → admission funnel. Every admitted enquiry passed through the earlier stages. */
export function funnel(db:DB){const n=db.enquiries.length;const reached=(i:number)=>db.enquiries.filter(e=>{const order=['New','Contacted','Follow-up','Interested','Admitted'];const k=order.indexOf(e.status);return e.status==='Not Interested'?i<=1:k>=i}).length;
 return[{stage:'Enquiries',n},{stage:'Contacted',n:reached(1)},{stage:'Interested',n:reached(3)},{stage:'Admitted',n:reached(4)}]}
export function sources(db:DB){const m=new Map<string,{source:string;enq:number;adm:number}>();for(const e of db.enquiries){const r=m.get(e.source)||{source:e.source,enq:0,adm:0};r.enq++;if(e.status==='Admitted')r.adm++;m.set(e.source,r)}
 return[...m.values()].map(r=>({...r,rate:r.enq?Math.round(r.adm/r.enq*100):0})).sort((a,b)=>b.adm-a.adm||b.enq-a.enq)}
export function months(n:number,ref=new Date()){return Array.from({length:n},(_,i)=>{const d=new Date(ref.getFullYear(),ref.getMonth()-n+1+i,1);const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;return{k,m:d.toLocaleString('en-IN',{month:'short'})}})}
export function trend(db:DB,n=6){return months(n).map(({k,m})=>({k,m,enquiries:db.enquiries.filter(e=>e.date.startsWith(k)).length,admissions:db.students.filter(s=>s.joined.startsWith(k)).length,collected:db.payments.filter(p=>p.date.startsWith(k)).reduce((a,p)=>a+p.amount,0)}))}
export function batches(db:DB){return db.courses.flatMap(c=>c.batches.map(b=>{const st=db.students.filter(s=>s.batch===b&&s.course===c.name&&s.status==='Active');const pcts=st.map(s=>attPct(db,s.id)).filter((x):x is number=>x!==null);
 return{course:c.name,batch:b,active:st.length,att:pcts.length?Math.round(pcts.reduce((a,x)=>a+x,0)/pcts.length):null,due:st.reduce((a,s)=>a+balanceOf(db,s),0)}}))}
export function dues(db:DB){return db.students.filter(s=>s.status!=='Inactive').map(s=>({s,bal:balanceOf(db,s),paid:paidOf(db,s.id)})).filter(x=>x.bal>0).sort((a,b)=>b.bal-a.bal)}
export function lowAttendance(db:DB,limit=85){return db.students.filter(s=>s.status==='Active').map(s=>({s,p:attPct(db,s.id)})).filter((x):x is {s:Student;p:number}=>x.p!==null&&x.p<limit).sort((a,b)=>a.p-b.p)}
/** One month at a glance — used by the printable monthly report. */
export function monthSummary(db:DB,k:string){const enq=db.enquiries.filter(e=>e.date.startsWith(k));const adm=db.students.filter(s=>s.joined.startsWith(k));const pay=db.payments.filter(p=>p.date.startsWith(k));const att=db.attendance.filter(a=>a.date.startsWith(k));
 const byCourse=db.courses.map(c=>({course:c.name,enquiries:enq.filter(e=>e.course===c.name).length,admissions:adm.filter(s=>s.course===c.name).length,collected:pay.filter(p=>db.students.find(s=>s.id===p.studentId)?.course===c.name).reduce((a,p)=>a+p.amount,0)}));
 const methods=[...new Set(pay.map(p=>p.method))].map(m=>({method:m,amount:pay.filter(p=>p.method===m).reduce((a,p)=>a+p.amount,0),count:pay.filter(p=>p.method===m).length}));
 return{enquiries:enq.length,admissions:adm.length,conversion:enq.length?Math.round(enq.filter(e=>e.status==='Admitted').length/enq.length*100):0,collected:pay.reduce((a,p)=>a+p.amount,0),payments:pay.length,attendance:att.length?Math.round(att.filter(a=>a.status!=='Absent').length/att.length*100):null,sessions:att.length,byCourse,methods,outstanding:dues(db).reduce((a,x)=>a+x.bal,0)}}
