/* Logic checks for CentreFlow — run with `npm test`. */
import {seed} from '../src/seed';import {migrate} from '../src/store';
import {funnel,sources,trend,batches,dues,followQueue,monthSummary,attPct,paidOf,lowAttendance} from '../src/lib/insights';
import {today,monthKey} from '../src/utils';
let pass=0,fail=0;const ok=(n:string,c:boolean)=>{if(c){pass++}else{fail++;console.log('FAIL',n)}};
const db=seed();
ok('seed has 5 courses with batches',db.courses.length===5&&db.courses.every(c=>c.batches.length>0));
ok('seed centre set',!!db.centre.name);
ok('every student course exists',db.students.every(s=>db.courses.some(c=>c.name===s.course&&c.batches.includes(s.batch))));
const f=funnel(db);ok('funnel starts at all enquiries',f[0].n===db.enquiries.length);ok('funnel never grows',f.every((x,i)=>i===0||x.n<=f[i-1].n));ok('funnel admitted = admitted count',f[3].n===db.enquiries.filter(e=>e.status==='Admitted').length);
const s=sources(db);ok('sources cover all enquiries',s.reduce((a,x)=>a+x.enq,0)===db.enquiries.length);ok('source rates 0..100',s.every(x=>x.rate>=0&&x.rate<=100));
const tr=trend(db,6);ok('trend 6 months',tr.length===6&&tr[5].k===monthKey());
ok('trend collected ≤ total payments',tr.reduce((a,x)=>a+x.collected,0)<=db.payments.reduce((a,p)=>a+p.amount,0));
const bs=batches(db);ok('batch active counts add up',bs.reduce((a,b)=>a+b.active,0)===db.students.filter(x=>x.status==='Active').length);
const d=dues(db);ok('dues all positive',d.every(x=>x.bal>0));ok('dues sorted desc',d.every((x,i)=>i===0||x.bal<=d[i-1].bal));ok('no overpaid student',db.students.every(x=>paidOf(db,x.id)<=x.fee));
const q=followQueue(db,today());ok('queue buckets disjoint',new Set([...q.overdue,...q.today,...q.upcoming].map(e=>e.id)).size===q.overdue.length+q.today.length+q.upcoming.length);
ok('queue excludes closed',[...q.overdue,...q.today,...q.upcoming,...q.unscheduled].every(e=>e.status!=='Admitted'&&e.status!=='Not Interested'));
ok('overdue really overdue',q.overdue.every(e=>e.followUp<today()));
const ms=monthSummary(db,monthKey());ok('summary by-course sums',ms.byCourse.reduce((a,c)=>a+c.collected,0)===ms.collected);ok('summary methods sum',ms.methods.reduce((a,m)=>a+m.amount,0)===ms.collected);
ok('attPct null when no marks',attPct({...db,attendance:[]},db.students[0].id)===null);ok('attPct in range',db.students.every(x=>{const p=attPct(db,x.id);return p===null||(p>=0&&p<=100)}));
ok('low attendance below limit',lowAttendance(db,85).every(x=>x.p<85));
// migration of v1 saved data (no courses / centre)
const v1:any={enquiries:db.enquiries,students:db.students,payments:db.payments,attendance:db.attendance};
const m=migrate(v1)!;ok('v1 migrates',!!m&&m.courses.length===5&&!!m.centre.name);ok('v1 keeps records',m.students.length===db.students.length&&m.payments.length===db.payments.length);
const odd:any={...v1,students:[...v1.students,{...v1.students[0],id:'x',phone:'1',course:'Chess Club',batch:'CC-1'}]};const m2=migrate(odd)!;ok('unknown course kept',m2.courses.some(c=>c.name==='Chess Club'&&c.batches.includes('CC-1')));
ok('invalid backup rejected',migrate({students:[]})===null&&migrate(null)===null);
ok('backup with app header restores',!!migrate({app:'CentreFlow',version:2,...db}));
console.log(`${pass} passed, ${fail} failed`);if(fail)process.exit(1);
