export const iso=(d:Date)=>d.toISOString().slice(0,10);
export const today=()=>iso(new Date());
export const addDays=(n:number)=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
export const inr=(n:number)=>'₹'+n.toLocaleString('en-IN');
export const uid=()=>Math.random().toString(36).slice(2,10);
export function csv(name:string,rows:Record<string,string|number>[]){if(!rows.length)return false;const h=Object.keys(rows[0]);const q=(v:unknown)=>`"${String(v).replace(/"/g,'""')}"`;const t=[h.join(','),...rows.map(r=>h.map(k=>q(r[k])).join(','))].join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download=name+'.csv';a.click();return true}
