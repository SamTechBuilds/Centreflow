import {useEffect,useState} from 'react';import {NavLink,Navigate,Route,Routes,useLocation} from 'react-router-dom';
import {Sun,PieChart,PhoneCall,GraduationCap,Wallet,CalendarCheck,FileBarChart,Settings as Cog,Menu,X,Bell,RotateCcw} from 'lucide-react';
import {useApp} from './store';import {Confirm} from './components/ui';import {today} from './utils';import {followQueue} from './lib/insights';
import Today from './pages/Today';import Dashboard from './pages/Dashboard';import Enquiries from './pages/Enquiries';import Students from './pages/Students';import Fees from './pages/Fees';import Attendance from './pages/Attendance';import Reports from './pages/Reports';import SettingsPage from './pages/Settings';
const NAV=[['/','Today',Sun],['/enquiries','Enquiries',PhoneCall],['/students','Students',GraduationCap],['/fees','Fees',Wallet],['/attendance','Attendance',CalendarCheck],['/insights','Insights',PieChart],['/reports','Reports',FileBarChart],['/settings','Settings',Cog]] as const;
const MOBILE=['/','/enquiries','/students','/fees','/attendance'];
function Logo(){return <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 shadow-sm"><svg viewBox="0 0 32 32" width="22" height="22" aria-hidden><path d="M8 20c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="#a3e8d6" strokeWidth="3.2" fill="none" strokeLinecap="round"/><circle cx="16" cy="21.5" r="2.8" fill="#f6b545"/></svg></span>}
export default function App(){
 const {db,toasts,reset}=useApp();const [open,setOpen]=useState(false);const [rs,setRs]=useState(false);const loc=useLocation();
 const q=followQueue(db,today());const due=q.overdue.length+q.today.length;
 const cur=NAV.find(n=>n[0]===loc.pathname);
 useEffect(()=>{document.title=(cur?cur[1]+' · ':'')+'CentreFlow';setOpen(false);window.scrollTo(0,0)},[loc.pathname]);
 const link=(to:string,l:string,I:any,count?:number)=><NavLink key={to} to={to} end className={({isActive})=>`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive?'bg-brand-600 text-white shadow-sm':'text-ink-soft hover:bg-brand-50 hover:text-brand-700'}`}>{({isActive})=><><I size={18} className={isActive?'':'text-ink-mute group-hover:text-brand-600'}/><span className="flex-1">{l}</span>{!!count&&<span className={`rounded-full px-1.5 text-[11px] font-bold ${isActive?'bg-white/25':'bg-sun-100 text-sun-600'}`}>{count}</span>}</>}</NavLink>;
 const side=<><div className="flex items-center gap-2.5 px-2"><Logo/><div><p className="text-[17px] font-extrabold leading-tight tracking-tight">CentreFlow</p><p className="max-w-[150px] truncate text-[11px] text-ink-mute">{db.centre.name}</p></div></div>
  <nav className="mt-7 space-y-1" aria-label="Main">{NAV.map(([to,l,I])=>link(to,l,I,to==='/'?due:undefined))}</nav>
  <div className="mt-auto space-y-3 pt-6"><div className="rounded-2xl bg-mint-50 p-3 text-xs text-mint-700"><b className="block text-[13px]">Demo mode</b>Fictional data, saved only in this browser.</div>
   <button onClick={()=>setRs(true)} className="flex items-center gap-2 px-2 text-xs font-semibold text-ink-mute hover:text-brand-700"><RotateCcw size={13}/>Reset demo data</button></div></>;
 return <div className="min-h-screen lg:flex">
  <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-paper-200 bg-paper-50/80 p-4 lg:flex">{side}</aside>
  {open&&<div className="no-print fixed inset-0 z-40 lg:hidden"><div className="absolute inset-0 bg-ink/30" onClick={()=>setOpen(false)}/><aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-paper-50 p-4 shadow-lift"><button aria-label="Close menu" className="icon-btn absolute right-3 top-4" onClick={()=>setOpen(false)}><X size={18}/></button>{side}</aside></div>}
  <div className="min-w-0 flex-1">
   <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-paper-200 bg-paper/85 px-4 py-2.5 backdrop-blur lg:hidden">
    <div className="flex items-center gap-2"><button className="icon-btn" aria-label="Open menu" onClick={()=>setOpen(true)}><Menu size={20}/></button><Logo/><span className="font-extrabold tracking-tight">CentreFlow</span></div>
    <NavLink to="/" aria-label={`${due} follow-ups due`} className="icon-btn relative"><Bell size={19}/>{due>0&&<span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">{due}</span>}</NavLink>
   </header>
   <main className="mx-auto max-w-7xl px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-10 lg:pt-8">
    <Routes><Route path="/" element={<Today/>}/><Route path="/insights" element={<Dashboard/>}/><Route path="/dashboard" element={<Navigate to="/insights" replace/>}/><Route path="/enquiries" element={<Enquiries/>}/><Route path="/students" element={<Students/>}/><Route path="/fees" element={<Fees/>}/><Route path="/attendance" element={<Attendance/>}/><Route path="/reports" element={<Reports/>}/><Route path="/settings" element={<SettingsPage/>}/>
     <Route path="*" element={<div className="card mx-auto mt-10 max-w-md text-center"><p className="text-lg font-extrabold">Page not found</p><p className="mt-1 text-sm text-ink-mute">That page doesn't exist in CentreFlow.</p><NavLink to="/" className="btn mt-4">Go to Today</NavLink></div>}/></Routes>
    <footer className="no-print mt-12 border-t border-paper-200 pt-5 text-center text-xs text-ink-mute">CentreFlow is a demo by <a className="font-semibold text-brand-700 hover:underline" href="https://www.samtechbuilds.com/services/student-management-software/" target="_blank" rel="noreferrer">Sam Tech Builds</a> · all names and numbers are fictional</footer>
   </main>
  </div>
  <nav className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-paper-200 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Quick">
   {NAV.filter(n=>MOBILE.includes(n[0])).map(([to,l,I])=><NavLink key={to} to={to} end className={({isActive})=>`relative flex flex-col items-center gap-0.5 py-2 text-[10.5px] font-semibold ${isActive?'text-brand-700':'text-ink-mute'}`}>{({isActive})=><><span className={`grid h-7 w-12 place-items-center rounded-full ${isActive?'bg-brand-100':''}`}><I size={18}/></span>{l}{to==='/'&&due>0&&<span className="absolute right-[22%] top-1 h-2 w-2 rounded-full bg-rose-500"/>}</>}</NavLink>)}
  </nav>
  <div className="no-print fixed bottom-20 right-4 z-[60] space-y-2 lg:bottom-5" aria-live="polite">{toasts.map(t=><div key={t.id} className={`rounded-2xl px-4 py-2.5 text-sm font-semibold text-white shadow-lift ${t.ok?'bg-ink':'bg-rose-600'}`}>{t.m}</div>)}</div>
  {rs&&<Confirm yes="Reset" msg="Reset all data to the original demo set? Your changes will be lost." onYes={()=>{reset();setRs(false)}} onNo={()=>setRs(false)}/>}
 </div>}
