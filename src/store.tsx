import {createContext,useContext,useEffect,useMemo,useState,ReactNode} from 'react';
import {DB,Enquiry,Student,Att,Course,Centre} from './types';
import {seed,DEFAULT_COURSES,DEFAULT_CENTRE} from './seed';
import {uid,today} from './utils';
type K='enquiries'|'students'|'payments'|'attendance';
export type FeeStatus='Paid'|'Partially Paid'|'Pending';
interface App{db:DB;courseMap:Record<string,Course>;toast:(m:string,ok?:boolean)=>void;toasts:{id:string;m:string;ok:boolean}[];
 upsert:(k:K,i:any)=>void;remove:(k:K,id:string)=>void;removeStudent:(id:string)=>void;convert:(e:Enquiry)=>void;
 saveStudent:(s:Student,enqId?:string)=>boolean;pay:(sid:string,amt:number,method:string,date:string)=>boolean;
 mark:(sid:string,date:string,st:Att['status'])=>void;reset:()=>void;restore:(d:any)=>boolean;
 paid:(sid:string)=>number;feeStatus:(s:Student)=>FeeStatus;saveCourses:(c:Course[])=>void;saveCentre:(c:Centre)=>void}
const Ctx=createContext<App>(null as any);export const useApp=()=>useContext(Ctx);
const KEY='cf_db';
/** Older saved data (v1) has no courses/centre — fill them in so nothing is lost. */
export function migrate(d:any):DB|null{
 if(!d||!['enquiries','students','payments','attendance'].every(k=>Array.isArray(d[k])))return null;
 const courses:Course[]=Array.isArray(d.courses)&&d.courses.length?d.courses:DEFAULT_COURSES.map(c=>({...c,batches:[...c.batches]}));
 // keep any course a record refers to, even if it was not in the course list
 const known=new Set(courses.map(c=>c.name));
 for(const r of [...d.students,...d.enquiries])if(r.course&&!known.has(r.course)){known.add(r.course);courses.push({name:r.course,fee:r.fee||0,duration:'',batches:r.batch?[r.batch]:['Batch 1']})}
 return{enquiries:d.enquiries,students:d.students,payments:d.payments,attendance:d.attendance,courses,centre:{...DEFAULT_CENTRE,...(d.centre||{})}}}
export function Provider({children}:{children:ReactNode}){
 const [db,setDb]=useState<DB>(()=>{try{const s=localStorage.getItem(KEY);if(s){const m=migrate(JSON.parse(s));if(m)return m}}catch{}return seed()});
 const [toasts,setT]=useState<App['toasts']>([]);
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}},[db]);
 const courseMap=useMemo(()=>Object.fromEntries(db.courses.map(c=>[c.name,c])),[db.courses]);
 const toast=(m:string,ok=true)=>{const id=uid();setT(t=>[...t,{id,m,ok}]);setTimeout(()=>setT(t=>t.filter(x=>x.id!==id)),3200)};
 const upsert=(k:K,item:any)=>setDb(d=>{const a=d[k] as any[];return{...d,[k]:a.some(x=>x.id===item.id)?a.map(x=>x.id===item.id?item:x):[item,...a]}});
 const remove=(k:K,id:string)=>setDb(d=>({...d,[k]:(d[k] as any[]).filter(x=>x.id!==id)}));
 const removeStudent=(id:string)=>setDb(d=>({...d,students:d.students.filter(s=>s.id!==id),payments:d.payments.filter(p=>p.studentId!==id),attendance:d.attendance.filter(a=>a.studentId!==id),enquiries:d.enquiries.map(e=>e.studentId===id?{...e,studentId:undefined,status:'Interested'}:e)}));
 const nextSid=()=>'CF-'+new Date().getFullYear()+'-'+String(Math.max(0,...db.students.map(s=>parseInt(s.sid.split('-')[2])||0))+1).padStart(3,'0');
 const saveStudent=(s:Student,enqId?:string)=>{const dup=db.students.find(x=>x.phone===s.phone&&x.id!==s.id);if(dup){toast(`A student with this phone already exists (${dup.sid}).`,false);return false}
  const isNew=!db.students.some(x=>x.id===s.id);const st=isNew?{...s,sid:nextSid(),log:[...s.log,{d:today(),t:enqId?'Admitted from enquiry':'Registered directly'}]}:{...s,log:[{d:today(),t:'Profile updated'},...s.log]};
  setDb(d=>({...d,students:isNew?[st,...d.students]:d.students.map(x=>x.id===s.id?st:x),enquiries:enqId?d.enquiries.map(e=>e.id===enqId?{...e,status:'Admitted',studentId:st.id}:e):d.enquiries}));toast(isNew?`Student ${st.sid} registered`:'Student updated');return true};
 const convert=(e:Enquiry)=>{if(e.studentId||db.students.some(s=>s.phone===e.phone)){toast('This enquiry is already admitted — no duplicate created.',false);return}
  const c=courseMap[e.course];saveStudent({id:uid(),sid:'',name:e.name,phone:e.phone,email:e.email,course:e.course,batch:c?.batches[0]||'',joined:today(),status:'Active',fee:c?.fee||0,log:[]},e.id)};
 const paid=(sid:string)=>db.payments.filter(p=>p.studentId===sid).reduce((a,p)=>a+p.amount,0);
 const feeStatus=(s:Student):FeeStatus=>{const p=paid(s.id);return p>=s.fee?'Paid':p>0?'Partially Paid':'Pending'};
 const pay=(sid:string,amt:number,method:string,date:string)=>{const s=db.students.find(x=>x.id===sid)!;if(!(amt>0)){toast('Enter an amount greater than 0.',false);return false}
  if(amt>s.fee-paid(sid)){toast('Amount exceeds the outstanding balance.',false);return false}upsert('payments',{id:uid(),studentId:sid,amount:amt,date,method});toast('Payment recorded');return true};
 const mark=(sid:string,date:string,status:Att['status'])=>setDb(d=>{const ex=d.attendance.find(a=>a.studentId===sid&&a.date===date);return{...d,attendance:ex?d.attendance.map(a=>a===ex?{...a,status}:a):[{id:uid(),studentId:sid,date,status},...d.attendance]}});
 const restore=(raw:any)=>{const m=migrate(raw);if(!m){toast('Invalid backup file.',false);return false}setDb(m);toast('Backup restored');return true};
 const reset=()=>{setDb(seed());toast('Demo data reset')};
 const saveCourses=(c:Course[])=>{setDb(d=>({...d,courses:c}));toast('Courses saved')};
 const saveCentre=(c:Centre)=>{setDb(d=>({...d,centre:c}));toast('Centre details saved')};
 return <Ctx.Provider value={{db,courseMap,toast,toasts,upsert,remove,removeStudent,convert,saveStudent,pay,mark,reset,restore,paid,feeStatus,saveCourses,saveCentre}}>{children}</Ctx.Provider>}
