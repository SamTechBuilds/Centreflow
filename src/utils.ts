export const iso=(d:Date)=>{const z=new Date(d.getTime()-d.getTimezoneOffset()*60000);return z.toISOString().slice(0,10)};
export const today=()=>iso(new Date());
export const addDays=(n:number)=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
export const inr=(n:number)=>'₹'+Math.round(n).toLocaleString('en-IN');
export const inrK=(n:number)=>n>=100000?'₹'+(n/100000).toFixed(n%100000?1:0)+'L':n>=1000?'₹'+(n/1000).toFixed(n%1000?1:0)+'k':'₹'+n;
export const uid=()=>Math.random().toString(36).slice(2,10);
export const fdate=(d:string)=>d?new Date(d+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'—';
export const fshort=(d:string)=>d?new Date(d+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'}):'—';
export const monthKey=(offset=0)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+offset);return iso(d).slice(0,7)};
export const monthName=(k:string)=>new Date(k+'-01T00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'});
export function csv(name:string,rows:Record<string,string|number>[]){if(!rows.length)return false;const h=Object.keys(rows[0]);const q=(v:unknown)=>`"${String(v).replace(/"/g,'""')}"`;const t='\ufeff'+[h.join(','),...rows.map(r=>h.map(k=>q(r[k])).join(','))].join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download=name+'.csv';a.click();return true}
