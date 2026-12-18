const one=(s,root=document)=>root.querySelector(s);
const all=(s,root=document)=>Array.from(root.querySelectorAll(s));
const menu=one('.menu');
function setMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
}
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}});
for(const table of all('table')){
  const heads=all('thead th',table);
  for(const row of all('tbody tr',table)) Array.from(row.cells).forEach((c,i)=>c.dataset.l=heads[i]?.textContent||'');
}

if(one('#case')){
 let step=0,mode='coach';
 const labels=['View finding','Read handoff','Restart example'];
 const prompts=[
 ['Coaching question','Which two timestamps could tell you whether the delay is in the dashboard or the shift log?'],
 ['Direct prompt','Compare the last update time in the dashboard with the most recent completed batch in the shift log.'],
 ['Recorded finding','The dashboard last updated at 14:05. The log shows completed batches at 14:12 and 14:23. The records disagree. The cause is still unknown.'],
 ['Shift handoff draft','Packing line • 14:30. Production count unchanged since 14:05. Two newer batches appear in the shift log. Dashboard support to review the missing updates. No equipment changes made.']
 ];
 const btn=one('#reveal'),toggle=one('.toggle'),icon=one('.arr',btn);
 function show(){
  const [a,b]=prompts[step===0?(mode==='coach'?0:1):step+1];
  one('#state').textContent=['Open','Finding logged','Handoff draft'][step];
  one('#promptLabel').textContent=a;one('#reply').textContent=b;
  btn.replaceChildren(labels[step],icon);
  all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  toggle.hidden=step!==0;
 }
 all('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;show()}));
 btn.addEventListener('click',()=>{step=(step+1)%3;show()});
}
