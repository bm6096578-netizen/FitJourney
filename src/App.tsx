// @ts-nocheck

import { useState, useEffect, useMemo } from 'react'
const pad=n=>String(n).padStart(2,'0');
const fmt=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],ORDER=[1,2,3,4,5,6,0];
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const CATS=['Lower Body','Upper Body','Recovery & Stretching','Full Body','Mobility & Flexibility','Light Activity','Rest Day'];
let uid=0;const nid=()=>'x'+Date.now().toString(36)+(uid++);
const E=(name,muscle,sets,reps,rest,tip,icon)=>({id:nid(),name,muscle,sets,reps,rest,tip,icon});
const mk=()=>({
1:{cat:CATS[0],ex:[E('Bodyweight Squat','Quads, glutes',3,'12',45,'Feet shoulder-width, sit back and down, chest up.','🦵'),E('Glute Bridge','Glutes, hamstrings',3,'15',45,'Lie on your back, drive hips up, squeeze at the top.','🌉'),E('Reverse Lunge','Quads, glutes',3,'10 each',60,'Step back, lower the knee toward the floor, push through the front heel.','🚶'),E('Calf Raise','Calves',3,'15',30,'Rise onto toes slowly, pause, lower with control.','🦶'),E('Wall Sit','Quads',3,'30 sec',45,'Back flat on the wall, thighs parallel to the floor.','🧱')]},
2:{cat:CATS[1],ex:[E('Knee Push-up','Chest, triceps',3,'10',60,'Hands under shoulders, body straight from knees to head.','💪'),E('Superman Hold','Back, glutes',3,'20 sec',45,'Lie face down, lift arms and legs, breathe steadily.','🦸'),E('Chair Tricep Dip','Triceps',3,'10',60,'Hands on a sturdy chair, lower elbows straight back.','🪑'),E('Shoulder Tap Plank','Core, shoulders',3,'12',45,'Keep hips still while tapping each shoulder.','🧘'),E('Forearm Plank','Core',3,'30 sec',45,'Straight line from head to heels, brace your core.','📏')]},
3:{cat:CATS[2],ex:[E('Cat-Cow','Spine',2,'10',20,'Alternate arching and rounding your back with your breath.','🐈'),E('Child’s Pose','Back, hips',2,'30 sec',15,'Sit hips back toward heels, arms reaching forward.','🧎'),E('Hamstring Stretch','Hamstrings',2,'30 sec',15,'Straight leg out, hinge from the hips.','🧘'),E('Hip Flexor Stretch','Hips',2,'30 sec',15,'Half-kneeling, tuck the pelvis and lean forward gently.','🌿')]},
4:{cat:CATS[3],ex:[E('Bodyweight Squat','Legs',3,'12',45,'Chest up, knees track over toes.','🦵'),E('Push-up (or Knee)','Chest, arms',3,'8',60,'Lower with control, press back up.','💪'),E('Glute Bridge','Glutes',3,'15',45,'Squeeze at the top for one second.','🌉'),E('Mountain Climbers','Core, cardio',3,'20',45,'Drive knees alternately, keep hips low.','⛰️'),E('Forearm Plank','Core',3,'30 sec',45,'Do not let your hips sag.','📏')]},
5:{cat:CATS[4],ex:[E('Hip Circles','Hips',2,'10 each',15,'Slow, wide circles with control.','⭕'),E('Thread the Needle','Upper back',2,'8 each',15,'From all fours, slide one arm under your body.','🧵'),E('World’s Greatest Stretch','Hips, spine',2,'5 each',20,'Lunge, rotate, reach to the sky.','🌍'),E('Shoulder Rolls','Shoulders',2,'15',10,'Big backward circles, relax your neck.','🔄')]},
6:{cat:CATS[5],ex:[E('Brisk Walk','Full body',1,'20 min',0,'Comfortable pace, you should still be able to talk.','🚶')]},
0:{cat:CATS[6],ex:[]}});
const KEY='fitjourney.v1';
const defaults=()=>({name:'',goal:2500,theme:window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light',schedule:mk(),done:{},prog:{},habits:[{id:'h1',name:'Complete today’s workout',auto:'workout'},{id:'h2',name:'Stretching'},{id:'h3',name:'Drink enough water',auto:'water'},{id:'h4',name:'Consistent sleep schedule'}],log:{},water:{}});
const load=()=>{try{const r=JSON.parse(localStorage.getItem(KEY));return r?{...defaults(),...r}:defaults()}catch(e){return defaults()}};

const sched=(s,k)=>s.schedule[parse(k).getDay()];
const isRest=(s,k)=>sched(s,k).cat==='Rest Day';
function stats(s,t){
 const done=s.done;let cur=0;
 for(let d=parse(t),i=0;i<800;i++,d=addDays(d,-1)){const k=fmt(d);if(done[k])cur++;else if(isRest(s,k)||k===t)continue;else break}
 const keys=Object.keys(done).sort();let best=0;
 if(keys.length){let run=0;for(let d=parse(keys[0]);fmt(d)<=t;d=addDays(d,1)){const k=fmt(d);if(done[k]){run++;best=Math.max(best,run)}else if(!isRest(s,k)&&k!==t)run=0}}
 const pct=from=>{let sc=0,dn=0;for(let d=from;fmt(d)<=t;d=addDays(d,1)){const k=fmt(d);if(!isRest(s,k)){sc++;if(done[k])dn++}}return sc?Math.round(dn/sc*100):0};
 const td=parse(t),mon=addDays(td,-((td.getDay()+6)%7));
 return{cur,best,days:keys.length,ex:keys.reduce((a,k)=>a+(done[k].count||0),0),week:pct(mon),month:pct(new Date(td.getFullYear(),td.getMonth(),1)),mon};
}
const prog=(s,t)=>{const day=sched(s,t),p=s.prog[t]||{};let tot=0,dn=0;day.ex.forEach(e=>{tot+=e.sets;dn+=Math.min(p[e.id]||0,e.sets)});return{tot,dn,pct:tot?Math.round(dn/tot*100):0,all:tot>0&&dn===tot}};
const setSets=(c,eid,n)=>c.up(o=>({prog:{...o.prog,[c.t]:{...(o.prog[c.t]||{}),[eid]:n}}}));
const finish=c=>{const day=sched(c.s,c.t);if(!prog(c.s,c.t).all)return;c.up(o=>({done:{...o.done,[c.t]:{cat:day.cat,count:day.ex.length}}}))};
const wTotal=(s,d)=>(s.water[d]||[]).reduce((a,b)=>a+b,0);
const hDone=(s,h,d)=>h.auto==='workout'?!!s.done[d]:h.auto==='water'?wTotal(s,d)>=s.goal:(s.log[d]||[]).includes(h.id);
const hPct=(s,d)=>s.habits.length?Math.round(s.habits.filter(h=>hDone(s,h,d)).length/s.habits.length*100):0;
const toggleHabit=(c,id,d)=>c.up(o=>{const l=o.log[d]||[];return{log:{...o.log,[d]:l.includes(id)?l.filter(x=>x!==id):[...l,id]}}});
const setDay=(c,dow,patch)=>c.up(o=>({schedule:{...o.schedule,[dow]:{...o.schedule[dow],...(typeof patch==='function'?patch(o.schedule[dow]):patch)}}}));

function Bars({data,color}){return <div className="flex items-end gap-1.5" style={{height:90}}>{data.map((d,i)=><div key={i} className="flex-1 flex flex-col items-center justify-end h-full" title={`${d.l}: ${d.t}`}><div style={{height:`${Math.max(d.v,2)}%`,background:color||'var(--lavd)',width:'100%',borderRadius:6,opacity:d.v?1:.25,transition:'height .4s'}}/><span className="mute" style={{fontSize:9,marginTop:3}}>{d.l}</span></div>)}</div>}
const Stat=({l,v,i})=><div className="card"><div className="mute text-sm">{i} {l}</div><div className="text-3xl font-bold mt-1">{v}</div></div>;

function Water({c}){
 const {s,t}=c,tot=wTotal(s,t),pct=Math.min(100,Math.round(tot/s.goal*100)),R=44,C=2*Math.PI*R,list=s.water[t]||[];
 const add=n=>c.up(o=>({water:{...o.water,[t]:[...(o.water[t]||[]),n]}}));
 const del=i=>c.up(o=>({water:{...o.water,[t]:(o.water[t]||[]).filter((_,j)=>j!==i)}}));
 return <div className="card"><h3 className="h">💧 Water intake</h3>
  <div className="flex items-center gap-4"><svg width="110" height="110" viewBox="0 0 110 110" role="img" aria-label={`${pct}% of water goal`}><circle cx="55" cy="55" r={R} fill="none" stroke="var(--line)" strokeWidth="9"/><circle cx="55" cy="55" r={R} fill="none" stroke="var(--lavd)" strokeWidth="9" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C*(1-pct/100)} transform="rotate(-90 55 55)" style={{transition:'stroke-dashoffset .5s'}}/><text x="55" y="60" textAnchor="middle" fill="var(--ink)" fontWeight="700" fontSize="20">{pct}%</text></svg>
  <div><div className="text-2xl font-bold">{tot} ml</div><div className="mute text-sm">{Math.max(0,s.goal-tot)} ml remaining of {s.goal}</div></div></div>
  <div className="flex gap-2 mt-3 flex-wrap">{[150,250,500].map(n=><button key={n} className="btn alt" onClick={()=>add(n)}>+{n}</button>)}</div>
  {list.length>0&&<div className="flex gap-1.5 flex-wrap mt-3">{list.map((n,i)=><button key={i} className="btn alt" style={{padding:'3px 10px',fontSize:12}} aria-label={`Remove ${n} ml`} onClick={()=>del(i)}>{n} ✕</button>)}</div>}
 </div>}

function Habits({c,d,edit}){
 const {s}=c;
 return <div className="space-y-2">{s.habits.length===0&&<p className="mute text-sm">No habits yet. Add one in the Habit Tracker.</p>}
 {s.habits.map(h=><label key={h.id} className="flex items-center gap-3 cursor-pointer"><input type="checkbox" checked={hDone(s,h,d)} disabled={!!h.auto} onChange={()=>toggleHabit(c,h.id,d)}/><span>{h.name}</span>{h.auto&&<span className="mute text-xs">auto</span>}</label>)}</div>}

function Heat({c}){
 const {s,t}=c,cy=+t.slice(0,4),[y,setY]=useState(cy);
 const cells=[],first=new Date(y,0,1);for(let i=0;i<first.getDay();i++)cells.push(null);
 for(let d=first;d.getFullYear()===y;d=addDays(d,1))cells.push(fmt(d));
 const weeks=[];for(let i=0;i<cells.length;i+=7)weeks.push(cells.slice(i,i+7));
 const lvl=k=>{const r=s.done[k];return !r?0:r.count>=6?3:r.count>=4?2:1};
 const tip=k=>{const r=s.done[k],sc=sched(s,k).cat;return `${k} · ${r?r.cat:sc} · `+(r?`Completed (${r.count} exercises)`:k>t?'Upcoming':sc==='Rest Day'?'Rest day':'Not completed')};
 const total=Object.keys(s.done).filter(k=>k.startsWith(String(y))).length;
 return <div className="card"><div className="flex items-center justify-between mb-3 flex-wrap gap-2"><h3 className="h" style={{margin:0}}>{total} workouts in {y}</h3>
  <div className="flex gap-2 items-center"><button className="btn alt" aria-label="Previous year" onClick={()=>setY(y-1)}>‹</button><b>{y}</b><button className="btn alt" aria-label="Next year" disabled={y>=cy} onClick={()=>setY(y+1)}>›</button></div></div>
  <div className="overflow-x-auto pb-2"><div className="flex gap-[3px]" style={{minWidth:'max-content'}}>
   <div className="flex flex-col gap-[3px] mr-1 mute" style={{fontSize:10}}><div className="h-4"/>{DAYS.map((d,i)=><div key={d} style={{height:12,lineHeight:'12px'}}>{i%2?d:''}</div>)}</div>
   {weeks.map((w,wi)=>{const m=w.find(k=>k&&k.slice(8)==='01');return <div key={wi} className="flex flex-col gap-[3px]"><div className="h-4 mute" style={{fontSize:10,whiteSpace:'nowrap'}}>{m?MONTHS[+m.slice(5,7)-1]:''}</div>
    {[0,1,2,3,4,5,6].map(di=>{const k=w[di];return k?<div key={di} className={`cell l${lvl(k)}`} title={tip(k)} style={{opacity:k>t?.35:1,outline:k===t?'2px solid var(--lavd)':'none'}}/>:<div key={di} className="cell" style={{background:'none'}}/>})}</div>})}
  </div></div>
  <div className="flex items-center gap-1.5 mute text-xs mt-2 justify-end">Less<span className="cell"/><span className="cell l1"/><span className="cell l2"/><span className="cell l3"/>More</div></div>}

function Guided({c,close}){
 const ex=sched(c.s,c.t).ex,[i,setI]=useState(0),[rest,setRest]=useState(0);
 useEffect(()=>{if(rest<=0)return;const id=setTimeout(()=>setRest(r=>r-1),1000);return()=>clearTimeout(id)},[rest]);
 const e=ex[i],d=(c.s.prog[c.t]||{})[e.id]||0,pr=prog(c.s,c.t),saved=!!c.s.done[c.t];
 const doSet=()=>{if(d>=e.sets)return;setSets(c,e.id,d+1);if(!(d+1===e.sets&&i===ex.length-1)&&e.rest)setRest(e.rest)};
 return <div style={{position:'fixed',inset:0,zIndex:50,background:'var(--bg)',overflow:'auto',padding:'max(16px,env(safe-area-inset-top,0px)) 16px max(16px,env(safe-area-inset-bottom,0px))'}}>
  <div className="max-w-xl mx-auto space-y-4">
   <div className="flex justify-between items-center"><button className="btn alt" onClick={close}>✕ Close</button><span className="mute">Exercise {i+1} of {ex.length}</span></div>
   <div className="bar" role="progressbar" aria-valuenow={pr.pct}><i style={{width:pr.pct+'%'}}/></div>
   <div className="card text-center"><div style={{fontSize:64}}>{e.icon}</div><h2 className="text-2xl font-bold">{e.name}</h2><p className="mute">{e.muscle}</p>
    <p className="my-3">{e.tip}</p><div className="text-lg"><b>{e.sets}</b> sets × <b>{e.reps}</b> · rest {e.rest}s</div>
    <div className="flex justify-center gap-2 my-4">{Array.from({length:e.sets}).map((_,k)=><span key={k} className="cell" style={{width:28,height:28,borderRadius:99,background:k<d?'var(--g3)':'var(--g0)'}}/>)}</div>
    {rest>0?<div><div className="text-4xl font-bold" style={{color:'var(--lavd)'}}>{rest}s</div><p className="mute">Rest…</p><button className="btn alt mt-2" onClick={()=>setRest(0)}>Skip rest</button></div>
     :<button className="btn" disabled={d>=e.sets} onClick={doSet}>{d>=e.sets?'Exercise complete ✓':`Complete set ${d+1}`}</button>}
   </div>
   <div className="flex gap-2"><button className="btn alt flex-1" disabled={i===0} onClick={()=>{setI(i-1);setRest(0)}}>← Previous</button><button className="btn alt flex-1" disabled={i===ex.length-1} onClick={()=>{setI(i+1);setRest(0)}}>Next →</button></div>
   {saved?<div className="card text-center">🎉 Workout saved for today.<br/><button className="btn mt-3" onClick={close}>Back to dashboard</button></div>
    :<button className="btn w-full" disabled={!pr.all} onClick={()=>{finish(c);close()}}>{pr.all?'Finish workout':`Finish workout (${pr.tot-pr.dn} sets left)`}</button>}
  </div></div>}

function Dash({c,start}){
 const {s,t,st}=c,td=parse(t),h=new Date().getHours(),g=h<12?'Good morning':h<17?'Good afternoon':'Good evening';
 const day=sched(s,t),rest=day.cat==='Rest Day',p=prog(s,t),done=!!s.done[t];
 return <div className="space-y-4">
  <div><h1 className="text-3xl font-bold">{g}{s.name?`, ${s.name}`:''}</h1><p className="mute">{td.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p></div>
  <div className="grid md:grid-cols-3 gap-4">
   <div className="card md:col-span-2">
    <div className="flex justify-between items-start flex-wrap gap-2"><div><div className="mute text-sm">Today’s workout</div><h2 className="text-2xl font-bold">{day.cat}</h2></div>
     {!rest&&day.ex.length>0&&<button className="btn" onClick={start}>{done?'Workout completed ✓ Review':p.dn?'Continue Workout':'Start Today’s Workout'}</button>}</div>
    {rest?<p className="mute mt-4">Rest day 🌿 Recover well. Your streak is safe today.</p>:day.ex.length===0?<p className="mute mt-4">No exercises planned. Add some in the Workout Planner.</p>:<>
     <div className="flex items-center gap-3 my-4"><div className="bar flex-1"><i style={{width:p.pct+'%'}}/></div><b>{p.pct}%</b></div>
     <div className="space-y-2">{day.ex.map(e=>{const ck=((s.prog[t]||{})[e.id]||0)>=e.sets;return <label key={e.id} className="flex items-center gap-3 p-3 rounded-2xl cursor-pointer" style={{background:ck?'var(--sage)':'transparent',border:'1px solid var(--line)'}}>
      <input type="checkbox" checked={ck} onChange={()=>setSets(c,e.id,ck?0:e.sets)}/><span style={{fontSize:26}}>{e.icon}</span>
      <div className="flex-1"><div className="font-semibold">{e.name}</div><div className="mute text-sm">{e.muscle} · {e.sets} × {e.reps} · rest {e.rest}s</div><div className="mute text-xs">{e.tip}</div></div></label>})}</div>
     {p.all&&!done&&<button className="btn w-full mt-4" onClick={()=>finish(c)}>Finish workout</button>}</>}
   </div>
   <div className="space-y-4">
    <div className="card"><div className="mute text-sm">🔥 Current streak</div><div className="text-4xl font-bold">{st.cur} <span className="text-base mute">days</span></div><div className="mute text-sm">Longest: {st.best}</div></div>
    <Water c={c}/>
   </div>
  </div>
  <div className="grid md:grid-cols-2 gap-4">
   <div className="card"><h3 className="h">Daily habits · {hPct(s,t)}%</h3><Habits c={c} d={t}/></div>
   <div className="card"><h3 className="h">This week · {st.week}%</h3><div className="flex gap-2">{ORDER.map((dow,k)=>{const d=fmt(addDays(st.mon,k)),r=s.schedule[dow].cat==='Rest Day',dn=!!s.done[d];return <div key={d} className="flex-1 text-center"><div className="mute text-xs mb-1">{DAYS[dow]}</div><div style={{height:36,borderRadius:10,display:'grid',placeItems:'center',background:dn?'var(--g3)':r?'var(--sage)':'var(--g0)',outline:d===t?'2px solid var(--lavd)':'none',color:dn?'#fff':'var(--mute)'}}>{dn?'✓':r?'🌿':''}</div></div>})}</div></div>
  </div></div>}

function Planner({c}){
 const {s}=c,[dow,setD]=useState(new Date().getDay()),[nm,setNm]=useState(''),day=s.schedule[dow];
 const upd=(id,p)=>setDay(c,dow,d=>({ex:d.ex.map(e=>e.id===id?{...e,...p}:e)}));
 const num=(v,m)=>Math.max(m,parseInt(v)||m);
 return <div className="space-y-4"><h1 className="text-3xl font-bold">Workout Planner</h1>
  <div className="flex gap-2 overflow-x-auto pb-1">{ORDER.map(k=><button key={k} onClick={()=>setD(k)} className={`nav ${k===dow?'on':''}`} style={{flexDirection:'column',gap:2,minWidth:90,alignItems:'center'}}><b>{DAYS[k]}</b><span className="text-xs mute" style={{whiteSpace:'nowrap'}}>{s.schedule[k].cat.split(' ')[0]}</span></button>)}</div>
  <div className="card"><div className="flex gap-3 items-center flex-wrap mb-3"><label className="mute text-sm">Category</label><select className="inp" style={{width:'auto'}} value={day.cat} onChange={e=>setDay(c,dow,{cat:e.target.value})}>{CATS.map(x=><option key={x}>{x}</option>)}</select></div>
   {day.ex.length===0&&<p className="mute">No exercises on this day.</p>}
   <div className="space-y-3">{day.ex.map(e=><div key={e.id} className="p-3 rounded-2xl" style={{border:'1px solid var(--line)'}}><div className="flex justify-between"><b>{e.icon} {e.name}</b><button className="btn alt" style={{padding:'2px 10px'}} aria-label={`Remove ${e.name}`} onClick={()=>setDay(c,dow,d=>({ex:d.ex.filter(x=>x.id!==e.id)}))}>Remove</button></div>
    <div className="mute text-sm mb-2">{e.muscle} · {e.tip}</div>
    <div className="grid grid-cols-3 gap-2 text-xs mute"><label>Sets<input className="inp" type="number" min="1" value={e.sets} onChange={x=>upd(e.id,{sets:num(x.target.value,1)})}/></label><label>Reps<input className="inp" value={e.reps} onChange={x=>upd(e.id,{reps:x.target.value})}/></label><label>Rest (s)<input className="inp" type="number" min="0" value={e.rest} onChange={x=>upd(e.id,{rest:Math.max(0,parseInt(x.target.value)||0)})}/></label></div></div>)}</div>
   <div className="flex gap-2 mt-4"><input className="inp" placeholder="New exercise name" value={nm} onChange={e=>setNm(e.target.value)}/><button className="btn" disabled={!nm.trim()} onClick={()=>{setDay(c,dow,d=>({ex:[...d.ex,E(nm.trim(),'Custom',3,'10',45,'Your custom exercise.','⭐')]}));setNm('')}}>Add</button></div></div></div>}

function Hist({c}){
 const rec=Object.entries(c.s.done).sort((a,b)=>b[0].localeCompare(a[0]));
 return <div className="space-y-4"><h1 className="text-3xl font-bold">Activity History</h1><Heat c={c}/>
  <div className="card"><h3 className="h">Completed workouts</h3>{rec.length===0?<p className="mute">Nothing yet. Finish a workout and it will appear here and on the graph.</p>:<div className="space-y-2">{rec.map(([d,r])=><div key={d} className="flex justify-between" style={{borderBottom:'1px solid var(--line)',paddingBottom:6}}><span>{d}</span><span>{r.cat}</span><span className="mute">{r.count} exercises</span></div>)}</div>}</div></div>}

function HabitPage({c}){
 const {s,t}=c,[d,setD]=useState(t),[nm,setNm]=useState(''),[ed,setEd]=useState(false);
 const days=Array.from({length:14},(_,i)=>fmt(addDays(parse(t),i-13)));
 return <div className="space-y-4"><h1 className="text-3xl font-bold">Habit Tracker</h1>
  <div className="card"><div className="flex items-center justify-between mb-3 flex-wrap gap-2"><div className="flex items-center gap-2"><button className="btn alt" aria-label="Previous day" onClick={()=>setD(fmt(addDays(parse(d),-1)))}>‹</button><b>{d}</b><button className="btn alt" aria-label="Next day" disabled={d>=t} onClick={()=>setD(fmt(addDays(parse(d),1)))}>›</button></div><b>{hPct(s,d)}% complete</b></div>
   {ed?<div className="space-y-2">{s.habits.map(h=><div key={h.id} className="flex gap-2"><input className="inp" value={h.name} onChange={e=>c.up(o=>({habits:o.habits.map(x=>x.id===h.id?{...x,name:e.target.value}:x)}))}/><button className="btn alt" onClick={()=>c.up(o=>({habits:o.habits.filter(x=>x.id!==h.id)}))}>Delete</button></div>)}</div>:<Habits c={c} d={d}/>}
   <div className="flex gap-2 mt-4"><input className="inp" placeholder="Add a custom habit" value={nm} onChange={e=>setNm(e.target.value)}/><button className="btn" disabled={!nm.trim()} onClick={()=>{c.up(o=>({habits:[...o.habits,{id:nid(),name:nm.trim()}]}));setNm('')}}>Add</button><button className="btn alt" onClick={()=>setEd(!ed)}>{ed?'Done':'Edit'}</button></div></div>
  <div className="card"><h3 className="h">Last 14 days</h3><Bars data={days.map(k=>({l:k.slice(8),v:hPct(s,k),t:hPct(s,k)+'%'}))} color="var(--sagd)"/></div></div>}

function Progress({c}){
 const {s,t,st}=c;
 const wk=Array.from({length:8},(_,i)=>{const m=addDays(st.mon,-7*(7-i));let n=0;for(let k=0;k<7;k++)if(s.done[fmt(addDays(m,k))])n++;return{l:MONTHS[m.getMonth()]+' '+m.getDate(),v:n/7*100,t:n+' workouts'}});
 const wa=Array.from({length:7},(_,i)=>{const k=fmt(addDays(parse(t),i-6));const v=wTotal(s,k);return{l:k.slice(8),v:Math.min(100,v/s.goal*100),t:v+' ml'}});
 const ha=Array.from({length:14},(_,i)=>{const k=fmt(addDays(parse(t),i-13));return{l:k.slice(8),v:hPct(s,k),t:hPct(s,k)+'%'}});
 return <div className="space-y-4"><h1 className="text-3xl font-bold">Progress</h1>
  <div className="grid grid-cols-2 md:grid-cols-3 gap-3"><Stat i="🔥" l="Current streak" v={st.cur}/><Stat i="🏆" l="Longest streak" v={st.best}/><Stat i="📆" l="Workout days" v={st.days}/><Stat i="💪" l="Exercises completed" v={st.ex}/><Stat i="📊" l="This week" v={st.week+'%'}/><Stat i="🗓️" l="This month" v={st.month+'%'}/></div>
  <Heat c={c}/>
  <div className="grid md:grid-cols-3 gap-4"><div className="card"><h3 className="h">Workouts per week</h3><Bars data={wk}/></div><div className="card"><h3 className="h">Habit consistency</h3><Bars data={ha} color="var(--sagd)"/></div><div className="card"><h3 className="h">Water (7 days)</h3><Bars data={wa} color="#6fa8dc"/></div></div></div>}

function Settings({c}){
 const {s}=c,[ok,setOk]=useState(false);
 return <div className="space-y-4 max-w-2xl"><h1 className="text-3xl font-bold">Settings</h1>
  <div className="card space-y-3"><label className="block mute text-sm">Your name<input className="inp" value={s.name} onChange={e=>c.up({name:e.target.value})}/></label>
   <label className="block mute text-sm">Daily water goal (ml)<input className="inp" type="number" min="500" step="100" value={s.goal} onChange={e=>c.up({goal:Math.max(500,parseInt(e.target.value)||500)})}/></label>
   <div className="flex items-center justify-between"><span>Theme</span><button className="btn alt" onClick={()=>c.up({theme:s.theme==='dark'?'light':'dark'})}>{s.theme==='dark'?'☀️ Light':'🌙 Dark'}</button></div></div>
  <div className="card"><h3 className="h">Weekly schedule</h3><div className="space-y-2">{ORDER.map(k=><div key={k} className="flex items-center gap-3"><span style={{width:40}}>{DAYS[k]}</span><select className="inp" value={s.schedule[k].cat} onChange={e=>setDay(c,k,{cat:e.target.value})}>{CATS.map(x=><option key={x}>{x}</option>)}</select></div>)}</div><p className="mute text-xs mt-2">Edit exercises in the Workout Planner and habits in the Habit Tracker.</p></div>
  <div className="card"><h3 className="h">Reset workout history</h3><p className="mute text-sm mb-3">Clears all completed workouts and in-progress sets. Habits and water history are kept.</p>
   {ok?<div className="flex gap-2"><button className="btn" onClick={()=>{c.up({done:{},prog:{}});setOk(false)}}>Yes, reset everything</button><button className="btn alt" onClick={()=>setOk(false)}>Cancel</button></div>:<button className="btn alt" onClick={()=>setOk(true)}>Reset history…</button>}</div></div>}

const NAV=[['dash','Dashboard','🏠'],['plan','Workout Planner','📅'],['hist','Activity History','🟩'],['habits','Habit Tracker','✅'],['prog','Progress','📈'],['set','Settings','⚙️']];
export default function App(){
 const [s,setS]=useState(load),[page,setPage]=useState('dash'),[t,setT]=useState(fmt(new Date())),[g,setG]=useState(false);
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}},[s]);
 useEffect(()=>{document.documentElement.dataset.theme=s.theme},[s.theme]);
 useEffect(()=>{const i=setInterval(()=>setT(fmt(new Date())),30000);return()=>clearInterval(i)},[]);
 const up=p=>setS(o=>({...o,...(typeof p==='function'?p(o):p)}));
 const st=useMemo(()=>stats(s,t),[s,t]),c={s,up,t,st};
 const view=page==='dash'?<Dash c={c} start={()=>setG(true)}/>:page==='plan'?<Planner c={c}/>:page==='hist'?<Hist c={c}/>:page==='habits'?<HabitPage c={c}/>:page==='prog'?<Progress c={c}/>:<Settings c={c}/>;
 return <div>
  <aside className="hidden md:flex flex-col gap-1 fixed left-0 top-0 h-full p-4" style={{width:240,borderRight:'1px solid var(--line)',background:'var(--card)',paddingTop:'calc(1rem + env(safe-area-inset-top,0px))'}}>
   <div className="text-xl font-bold mb-4 px-2" style={{color:'var(--lavd)'}}>🌿 FitJourney</div>{NAV.map(([k,l,i])=><button key={k} className={`nav ${page===k?'on':''}`} onClick={()=>setPage(k)}><span>{i}</span>{l}</button>)}</aside>
  <main className="md:ml-60 p-4 md:p-8 pb-28 md:pb-8 max-w-5xl">{view}</main>
  <nav className="md:hidden fixed bottom-0 inset-x-0 flex justify-around" style={{background:'var(--card)',borderTop:'1px solid var(--line)',padding:'6px 4px calc(6px + env(safe-area-inset-bottom,0px))'}}>{NAV.map(([k,l,i])=><button key={k} aria-label={l} className={`nav ${page===k?'on':''}`} style={{justifyContent:'center',width:'auto',padding:'8px 12px',fontSize:20}} onClick={()=>setPage(k)}>{i}</button>)}</nav>
  {g&&sched(s,t).ex.length>0&&<Guided c={c} close={()=>setG(false)}/>}
 </div>}
