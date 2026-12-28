import {DB,Enquiry,Student,Payment,Att,EStatus,Course,Centre} from './types';import {addDays,iso} from './utils';
export const COURSES:Record<string,{fee:number;batches:string[]}>={'Python Programming':{fee:18000,batches:['PY-Morning','PY-Evening']},'Data Analytics':{fee:24000,batches:['DA-Weekday','DA-Weekend']},'Web Development':{fee:20000,batches:['WD-Morning','WD-Evening']},'Spoken English':{fee:8000,batches:['SE-Batch A']},'NEET Foundation':{fee:30000,batches:['NF-Batch 1']}};
export const DEFAULT_COURSES:Course[]=[{name:'Python Programming',fee:18000,duration:'3 months',batches:['PY-Morning','PY-Evening']},{name:'Data Analytics',fee:24000,duration:'4 months',batches:['DA-Weekday','DA-Weekend']},{name:'Web Development',fee:20000,duration:'4 months',batches:['WD-Morning','WD-Evening']},{name:'Spoken English',fee:8000,duration:'2 months',batches:['SE-Batch A']},{name:'NEET Foundation',fee:30000,duration:'10 months',batches:['NF-Batch 1']}];
export const DEFAULT_CENTRE:Centre={name:'Bright Path Learning Centre',phone:'98400 00000',address:'Anna Nagar, Chennai'};
export const SOURCES=['Walk-in','Instagram','Website','Referral','Google Ads','Pamphlet'];
export const STAFF=['Divya Raman','Karthik Subbu','Nisha Fernandes'];
export const STATUSES:EStatus[]=['New','Contacted','Follow-up','Interested','Admitted','Not Interested'];
const names=['Aarav Menon','Priya Nair','Rohan Iyer','Sneha Kapoor','Vikram Rao','Ananya Das','Karan Mehta','Meera Pillai','Arjun Reddy','Diya Sharma','Harish Kumar','Lakshmi Venkat','Imran Sheikh','Pooja Bansal','Naveen Raj','Tanvi Joshi','Gokul Anand','Riya Thomas','Siddharth Nambiar','Kavya Murthy','Faizan Ali','Bhavna Patel'];
export function seed():DB{
 const cs=Object.keys(COURSES);const enquiries:Enquiry[]=[];const students:Student[]=[];const payments:Payment[]=[];const attendance:Att[]=[];
 const other:EStatus[]=['New','Contacted','Follow-up','Interested','Not Interested','Follow-up'];
 names.forEach((n,i)=>{const course=cs[i%cs.length];const adm=i<16;const status:EStatus=adm?'Admitted':other[i-16];
  const e:Enquiry={id:'e'+i,name:n,phone:'98'+String(40000000+i*137911).slice(0,8),email:n.split(' ')[0].toLowerCase()+'@example.com',course,source:SOURCES[i%6],date:addDays(-(150-i*6)),staff:STAFF[i%3],status,notes:adm?'Enrolled after demo class.':'Asked about fee instalments.',followUp:adm||status==='Not Interested'?'':addDays(i%2?-3:4+i%3)};
  if(adm){const joined=addDays(-(140-i*8));const s:Student={id:'s'+i,sid:'CF-2026-'+String(i+1).padStart(3,'0'),name:n,phone:e.phone,email:e.email,course,batch:COURSES[course].batches[i%COURSES[course].batches.length],joined,status:i===3?'Completed':i===9?'Inactive':'Active',fee:COURSES[course].fee,log:[{d:joined,t:'Admitted from enquiry'}]};
   e.studentId=s.id;students.push(s);const f=s.fee;const m=i%3;
   if(m===0){payments.push({id:'p'+i+'a',studentId:s.id,amount:Math.round(f*0.6),date:joined,method:'UPI'},{id:'p'+i+'b',studentId:s.id,amount:f-Math.round(f*0.6),date:addDays(-20-i),method:'Card'})}
   else if(m===1)payments.push({id:'p'+i+'a',studentId:s.id,amount:Math.round(f/2),date:joined,method:'Cash'});
   for(let d=1;d<=10;d++){const dt=new Date();dt.setDate(dt.getDate()-d);if(dt.getDay()===0)continue;const r=(i*7+d*3)%10;attendance.push({id:`a${i}_${d}`,studentId:s.id,date:iso(dt),status:r===0?'Absent':r===1?'Late':'Present'})}}
  enquiries.push(e)});
 return{enquiries,students,payments,attendance,courses:DEFAULT_COURSES.map(c=>({...c,batches:[...c.batches]})),centre:{...DEFAULT_CENTRE}}}
