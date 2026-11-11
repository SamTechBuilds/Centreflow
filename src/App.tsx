import {useState} from 'react';import {NavLink,Route,Routes,useLocation} from 'react-router-dom';import {LayoutDashboard,PhoneCall,GraduationCap,Wallet,CalendarCheck,BarChart3,Menu,Bell,RotateCcw,Settings as Cog} from 'lucide-react';
import {useApp} from './store';import {Confirm} from './components/ui';import {today} from './utils';
import Dashboard from './pages/Dashboard';import Enquiries from './pages/Enquiries';import Students from './pages/Students';import Fees from './pages/Fees';import Attendance from './pages/Attendance';import Reports from './pages/Reports';import SettingsPage from './pages/Settings';
const nav=[['/','Dashboard',LayoutDashboard],['/enquiries','Enquiries',PhoneCall],['/students','Students',GraduationCap],['/fees','Fees',Wallet],['/attendance','Attendance',CalendarCheck],['/reports','Reports',BarChart3],['/settings','Settings',Cog]] as const;
export default function App(){
 const {db,toasts,reset}=useApp();const [open,setOpen]=useState(false);const [rs,setRs]=useState(false);const loc=useLocation();
 const title=nav.find(n=>n[0]===loc.pathname)?.[1]||'Not found';
 const overdue=db.enquiries.filter(e=>e.followUp&&e.followUp<today()&&e.status!=='Admitted'&&e.status!=='Not Interested').length;
 return <div className="flex min-h-screen">
  <aside className={`fixed inset-y-0 left-0 z-40 w-60 transform bg-teal-950 p-4 text-teal-50 transition-transform md:static md:translate-x-0 ${open?'translate-x-0':'-translate-x-full'}`}>
   <div className="mb-8 flex items-center gap-2 text-xl font-bold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-400 text-teal-950">C</span>CentreFlow</div>
   <nav className="space-y-1">{nav.map(([to,l,I])=><NavLink key={to} to={to} end onClick={()=>setOpen(false)} className={({isActive})=>`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${isActive?'bg-amber-400 text-teal-950':'hover:bg-teal-900'}`}><I size={18}/>{l}</NavLink>)}</nav>
   <button onClick={()=>setRs(true)} className="absolute bottom-4 left-4 flex items-center gap-2 text-xs text-teal-200 hover:text-white"><RotateCcw size={14}/>Reset demo data</button>
  </aside>
  {open&&<div className="fixed inset-0 z-30 bg-black/30 md:hidden" onClick={()=>setOpen(false)}/>}
  <div className="min-w-0 flex-1">
   <header className="sticky top-0 z-20 flex items-center justify-between border-b border-stone-200 bg-white/90 px-4 py-3 backdrop-blur">
    <div className="flex items-center gap-3"><button className="md:hidden" aria-label="Menu" onClick={()=>setOpen(true)}><Menu/></button><h1 className="text-lg font-bold">{title}</h1></div>
    <div className="flex items-center gap-4"><span className="relative" title={`${overdue} overdue follow-ups`}><Bell size={20}/>{overdue>0&&<span className="absolute -right-2 -top-2 rounded-full bg-rose-600 px-1.5 text-[10px] font-bold text-white">{overdue}</span>}</span><span className="grid h-8 w-8 place-items-center rounded-full bg-teal-800 text-xs font-bold text-white">DR</span></div>
   </header>
   <main className="p-4 md:p-6"><Routes><Route path="/" element={<Dashboard/>}/><Route path="/enquiries" element={<Enquiries/>}/><Route path="/students" element={<Students/>}/><Route path="/fees" element={<Fees/>}/><Route path="/attendance" element={<Attendance/>}/><Route path="/reports" element={<Reports/>}/><Route path="/settings" element={<SettingsPage/>}/><Route path="*" element={<p>Page not found.</p>}/></Routes></main>
  </div>
  <div className="fixed bottom-4 right-4 z-[60] space-y-2" aria-live="polite">{toasts.map(t=><div key={t.id} className={`rounded-lg px-4 py-2 text-sm font-medium text-white shadow-lg ${t.ok?'bg-teal-800':'bg-red-600'}`}>{t.m}</div>)}</div>
  {rs&&<Confirm msg="Reset all data to the original demo set? Your changes will be lost." onYes={()=>{reset();setRs(false)}} onNo={()=>setRs(false)}/>}
 </div>}
