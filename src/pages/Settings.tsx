import {useRef,useState} from 'react';import {Download,Upload} from 'lucide-react';import {useApp} from '../store';import {card,btn,btn2,Confirm} from '../components/ui';import {today} from '../utils';
export default function Settings(){
 const {db,restore,reset,toast}=useApp();const ref=useRef<HTMLInputElement>(null);const [rs,setRs]=useState(false);
 const exp=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));a.download=`centreflow-backup-${today()}.json`;a.click();toast('Backup downloaded')};
 const imp=async(f?:File)=>{if(!f)return;try{const d=JSON.parse(await f.text());if(!['enquiries','students','payments','attendance'].every(k=>Array.isArray(d[k])))throw new Error();restore(d)}catch{toast('Invalid backup file.',false)}if(ref.current)ref.current.value=''};
 return <div className="max-w-xl space-y-4">
  <div className={card}><h3 className="font-bold">Backup &amp; restore</h3><p className="mt-1 text-sm text-slate-600">Data lives only in this browser. Download a backup to keep it safe or move it to another device.</p>
   <p className="mt-2 text-xs text-slate-500">{db.enquiries.length} enquiries · {db.students.length} students · {db.payments.length} payments · {db.attendance.length} attendance records</p>
   <div className="mt-3 flex gap-2"><button className={btn} onClick={exp}><Download size={16}/>Download backup</button><button className={btn2} onClick={()=>ref.current?.click()}><Upload size={16}/>Restore from file</button><input ref={ref} type="file" accept="application/json" hidden aria-label="Backup file" onChange={e=>imp(e.target.files?.[0])}/></div></div>
  <div className={card}><h3 className="font-bold">Demo data</h3><p className="mt-1 text-sm text-slate-600">Restore the original fictional sample set.</p><button className={btn2+' mt-3'} onClick={()=>setRs(true)}>Reset demo data</button></div>
  {rs&&<Confirm msg="Reset all data to the original demo set? Your changes will be lost." onYes={()=>{reset();setRs(false)}} onNo={()=>setRs(false)}/>}
 </div>}
