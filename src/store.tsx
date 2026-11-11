import {createContext,useContext,useEffect,useState,ReactNode} from 'react';import {DB,Enquiry,Student,Att} from './types';import {seed,COURSES} from './seed';import {uid,today} from './utils';
type K=keyof DB;
interface App{db:DB;toast:(m:string,ok?:boolean)=>void;toasts:{id:string;m:string;ok:boolean}[];upsert:(k:K,i:any)=>void;remove:(k:K,id:string)=>void;removeStudent:(id:string)=>void;convert:(e:Enquiry)=>void;saveStudent:(s:Student,enqId?:string)=>boolean;pay:(sid:string,amt:number,method:string,date:string)=>boolean;mark:(sid:string,date:string,st:Att['status'])=>void;reset:()=>void;restore:(d:DB)=>void;paid:(sid:string)=>number;feeStatus:(s:Student)=>'Paid'|'Partially Paid'|'Pending'}
const Ctx=createContext<App>(null as any);export const useApp=()=>useContext(Ctx);
export function Provider({children}:{children:ReactNode}){
 const [db,setDb]=useState<DB>(()=>{try{const s=localStorage.getItem('cf_db');if(s)return JSON.parse(s)}catch{}return seed()});
 const [toasts,setT]=useState<App['toasts']>([]);
 useEffect(()=>{localStorage.setItem('cf_db',JSON.stringify(db))},[db]);
 const toast=(m:string,ok=true)=>{const id=uid();setT(t=>[...t,{id,m,ok}]);setTimeout(()=>setT(t=>t.filter(x=>x.id!==id)),3200)};
 const upsert=(k:K,item:any)=>setDb(d=>{const a=d[k] as any[];return{...d,[k]:a.some(x=>x.id===item.id)?a.map(x=>x.id===item.id?item:x):[item,...a]}});
 const remove=(k:K,id:string)=>setDb(d=>({...d,[k]:(d[k] as any[]).filter(x=>x.id!==id)}));
 const removeStudent=(id:string)=>setDb(d=>({...d,students:d.students.filter(s=>s.id!==id),payments:d.payments.filter(p=>p.studentId!==id),attendance:d.attendance.filter(a=>a.studentId!==id),enquiries:d.enquiries.map(e=>e.studentId===id?{...e,studentId:undefined,status:'Interested'}:e)}));
 const nextSid=()=>'CF-'+new Date().getFullYear()+'-'+String(Math.max(0,...db.students.map(s=>parseInt(s.sid.split('-')[2])||0))+1).padStart(3,'0');
 const saveStudent=(s:Student,enqId?:string)=>{const dup=db.students.find(x=>x.phone===s.phone&&x.id!==s.id);if(dup){toast(`A student with this phone already exists (${dup.sid}).`,false);return false}
  const isNew=!db.students.some(x=>x.id===s.id);const st=isNew?{...s,sid:nextSid(),log:[...s.log,{d:today(),t:enqId?'Admitted from enquiry':'Registered directly'}]}:{...s,log:[{d:today(),t:'Profile updated'},...s.log]};
  setDb(d=>({...d,students:isNew?[st,...d.students]:d.students.map(x=>x.id===s.id?st:x),enquiries:enqId?d.enquiries.map(e=>e.id===enqId?{...e,status:'Admitted',studentId:st.id}:e):d.enquiries}));toast(isNew?`Student ${st.sid} registered`:'Student updated');return true};
 const convert=(e:Enquiry)=>{if(e.studentId||db.students.some(s=>s.phone===e.phone)){toast('This enquiry is already admitted — no duplicate created.',false);return}
  saveStudent({id:uid(),sid:'',name:e.name,phone:e.phone,email:e.email,course:e.course,batch:COURSES[e.course].batches[0],joined:today(),status:'Active',fee:COURSES[e.course].fee,log:[]},e.id)};
 const paid=(sid:string)=>db.payments.filter(p=>p.studentId===sid).reduce((a,p)=>a+p.amount,0);
 const feeStatus=(s:Student)=>{const p=paid(s.id);return p>=s.fee?'Paid':p>0?'Partially Paid':'Pending'};
 const pay=(sid:string,amt:number,method:string,date:string)=>{const s=db.students.find(x=>x.id===sid)!;if(!(amt>0)){toast('Enter an amount greater than 0.',false);return false}
  if(amt>s.fee-paid(sid)){toast('Amount exceeds the outstanding balance.',false);return false}upsert('payments',{id:uid(),studentId:sid,amount:amt,date,method});toast('Payment recorded');return true};
 const mark=(sid:string,date:string,status:Att['status'])=>setDb(d=>{const ex=d.attendance.find(a=>a.studentId===sid&&a.date===date);return{...d,attendance:ex?d.attendance.map(a=>a===ex?{...a,status}:a):[{id:uid(),studentId:sid,date,status},...d.attendance]}});
 const restore=(d:DB)=>{setDb(d);toast('Backup restored')};
 const reset=()=>{setDb(seed());toast('Demo data reset')};
 return <Ctx.Provider value={{db,toast,toasts,upsert,remove,removeStudent,convert,saveStudent,pay,mark,reset,restore,paid,feeStatus}}>{children}</Ctx.Provider>}
