'use strict';
(()=>{
const by=id=>document.getElementById(id);
const text=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=name=>'<svg aria-hidden="true" class="ic"><use href="#'+name+'"/></svg>';
if(!by('work'))return;
const categories=[
 ['People','Whose participation or availability might affect the outcome?'],
 ['Process','Which step is easy to miss or repeat?'],
 ['Tools','What is missing or difficult to use?'],
 ['Information','Where might the facts be incomplete or unclear?'],
 ['Timing','What competes for time or happens too early or late?'],
 ['Environment','Which conditions make the problem more likely?']
];
const examples=[
 {
 issue:'Our projects keep running late',
 causes:['One person reviews every project','Reviews start too late','Requests arrive in different places','Requirements keep changing','Review time is missing from estimates','Several launches overlap'],
 focus:1,why:['We request approval just before delivery.','The schedule ends when the draft is done.','Our planning template has no review step.','The template came from a project with no external reviewers.'],
 evidence:'The last three projects each had two days of review after the planned delivery date. Check whether other delays started earlier.',
 test:'Add a review step with a named reviewer to the next two project plans.',
 measure:'Compare planned and actual delivery dates. Check whether feedback arrives before the deadline.'
 },
 {
 issue:'Shoppers leave at checkout',
 causes:['Shoppers are comparing prices','Creating an account is required','Mobile payment is hard to find','Shipping costs appear late','Delivery takes too long','Shoppers lose their connection'],
 focus:3,why:['The full total appears on the last screen.','The cart waits for a full address to estimate delivery.','The shipping service asks for a postal code, but the cart never asks for one.','The cart was designed for local pickup only.'],
 evidence:'In this example, four of six testers paused when they saw shipping. Check how often pickup customers leave at the same step.',
 test:'Offer a postal code estimate in the cart and compare with the current checkout.',
 measure:'Compare the share of delivery orders completed in both groups over two weeks.'
 },
 {
 issue:'I keep missing my morning walk',
 causes:['My walking partner changed schedules','I start reading messages before leaving','I spend time finding my shoes','The reminder is easy to miss','The walk overlaps with breakfast','It is still dark when I wake up'],
 focus:1,why:['I pick up my phone to stop the alarm.','I see unread messages on the lock screen.','My phone shows message previews as soon as I wake up.','My quiet hours end before my walk.'],
 evidence:'On three mornings I spent the first 20 minutes in messages. Check whether the walk also gets skipped on quiet mornings.',
 test:'Keep notifications silent through the planned walk for one week.',
 measure:'Count how many mornings I leave by 7:30 and compare with last week.'
 }
];
function cause(note){return {note,why:['','','',''],evidence:'',test:'',measure:''}}
function blank(issue){
 return {issue,example:false,step:0,focus:null,groups:categories.map(([name])=>({name,items:[]}))};
}
function sample(i){
 const ex=examples[i],data=blank(ex.issue);
 data.example=true;
 data.groups.forEach((g,n)=>g.items.push(cause(ex.causes[n])));
 Object.assign(data.groups[ex.focus].items[0],{why:[...ex.why],evidence:ex.evidence,test:ex.test,measure:ex.measure});
 data.focus=[ex.focus,0];return data;
}
const storage='mindthora-root-v1'+(document.body.dataset.variant||'');
let draft=null;
try{const d=JSON.parse(sessionStorage.getItem(storage));if(d?.groups?.length===6&&d.issue)draft=d}catch{}
const current=()=>draft.focus?draft.groups[draft.focus[0]].items[draft.focus[1]]:null;
const paths=()=>draft.groups.flatMap((g,n)=>g.items.map((x,j)=>({n,j,x})));
const save=()=>{
 try{if(draft)sessionStorage.setItem(storage,JSON.stringify(draft));else sessionStorage.removeItem(storage)}
 catch{by('saveStatus').textContent='This browser cannot retain the draft on refresh. Save your plan before leaving.'}
 by('resume').hidden=!draft;
};
const dialog=by('editor'),input=by('answer');
let submitEdit=null,drop=null;
function ask({title,hint,value='',label='',button='Save',action,max=180,remove=null}){
 by('editorTitle').textContent=title;by('hint').textContent=hint;
 by('answerLabel').hidden=input.hidden=!label;by('answerLabel').textContent=label;
 input.required=!!label;input.maxLength=max;input.value=value;input.setCustomValidity('');
 by('save').textContent=button;by('delete').hidden=!remove;submitEdit=action;drop=remove;
 dialog.showModal();
 if(label){input.focus();input.select()}else by('cancel').focus()
}
input.oninput=()=>input.setCustomValidity('');
by('cancel').onclick=()=>dialog.close();
by('delete').onclick=()=>{dialog.close();if(drop)drop()};
by('editForm').onsubmit=e=>{
 e.preventDefault();let v=input.value.trim();
 if(!input.hidden&&!v){input.setCustomValidity('Enter a few words.');input.reportValidity();return}
 dialog.close();submitEdit(v);
};
function newDraft(next){
 const proceed=()=>{draft=next;by('problem').value='';run(0)};
 if(draft)ask({title:'Replace this draft?',hint:'There is already an analysis in this tab. Replacing it clears the previous notes. You can cancel and save them first.',button:'Replace draft',action:proceed});
 else proceed()
}
function showHome(){
 by('home').hidden=false;by('work').hidden=true;by('nav').hidden=false;by('leave').hidden=true;save();
 window.scrollTo({top:0,behavior:'instant'})
}
function run(step,goTop=true){
 by('home').hidden=true;by('work').hidden=false;by('nav').hidden=true;by('leave').hidden=false;
 by('kind').textContent=draft.example?'Worked example · Fictional details':'Your problem';
 by('issue').textContent=draft.issue;draft.step=step;
 document.querySelectorAll('[data-tab]').forEach(b=>{if(Number(b.dataset.tab)===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
 by('step').innerHTML=(step===0?map():!current()?empty():step===1?whys():plan())+'<div id="printout"></div>';
 if(step===1&&current())refreshWhy();save();if(goTop){window.scrollTo({top:0,behavior:'instant'});by('issue').focus({preventScroll:true})}
}
function openNew(n){
 const group=draft.groups[n];
 ask({title:'Add a possible cause',label:group.name,hint:group.name===categories[n][0]?categories[n][1]:'What might contribute to the problem in this category?',button:'Add cause',action:v=>{
 group.items.push(cause(v));draft.focus=[n,group.items.length-1];run(0,false)
 }})
}
function editCause(){
 const c=current();if(!c)return;
 ask({title:'Edit this cause',value:c.note,label:'Why might this happen?',hint:'Review the rest of the answers if you change this idea.',action:v=>{c.note=v;run(draft.step,false)},remove:()=>ask({
 title:'Remove this cause?',hint:'This also removes its Five Whys and action plan from this draft.',button:'Remove cause',action:()=>{
 draft.groups[draft.focus[0]].items.splice(draft.focus[1],1);
 const p=paths()[0];draft.focus=p?[p.n,p.j]:null;run(0)
 }})})
}
function map(){
 const bone=(g,n)=>{
 const items=g.items.map((x,j)=>'<button class="cause '+(current()===x?'chosen':'')+'" aria-pressed="'+(current()===x)+'" data-focus="'+n+','+j+'">'+text(x.note)+'</button>').join('');
 return '<div class="bone '+(n>2?'low':'')+'" style="grid-area:'+(n>2?3:1)+'/'+(n%3+1)+'"><div class="branch"><h3><button class="topic" data-rename="'+n+'" aria-label="Rename '+text(g.name)+'">'+text(g.name)+icon('pen')+'</button></h3>'+items+'<button class="smallbtn" data-add="'+n+'" aria-label="Add cause under '+text(g.name)+'">'+icon('add')+' Add cause</button></div><div class="rib"></div></div>'
 };
 const c=current();
 return '<h2>What might be contributing?</h2><p>Add ideas to the branches. Rename any category to fit your problem, then select a cause to explore. Each cause keeps its own notes.</p>'+
 '<div class="map" role="group" aria-label="Fishbone diagram">'+draft.groups.map(bone).join('')+'<div class="spine"></div><div class="effect"><small>Problem</small>'+text(draft.issue)+'</div></div>'+
 '<div class="next">'+(c?'<div><p>Selected cause</p><p><strong>'+text(c.note)+'</strong></p><button class="smallbtn" data-act="edit">'+icon('pen')+' Edit cause</button></div><button class="primary" data-act="why">Explore Five Whys '+icon('arrow')+'</button>':'<p>Start with a possible explanation. You can compare several before choosing one to test.</p><button class="primary" data-add="0">Add a first cause '+icon('add')+'</button>')+'</div>'
}
function empty(){return '<div class="flow"><h2>Start with one possible cause.</h2><p>Add a cause to the fishbone, then follow it through the Five Whys and make a plan.</p><div class="next"><button class="primary" data-act="map">Open fishbone '+icon('arrow')+'</button></div></div>'}
function choose(){
 const list=paths();
 if(list.length===1)return '';
 return '<label for="changeFocus" class="sr">Choose another possible cause</label><select id="changeFocus">'+list.map(({n,j,x})=>'<option value="'+n+','+j+'" '+(x===current()?'selected':'')+'>'+text(draft.groups[n].name)+' — '+text(x.note)+'</option>').join('')+'</select>'
}
function whys(){
 const c=current();
 return '<div class="flow"><h2>Why did this happen?</h2><p>The selected cause is your first answer. Keep asking why as long as you can support the next answer. Five is a guide. Stop sooner if the next step is a guess.</p>'+choose()+
 '<div class="focus"><div class="kicker">Why 1 · '+text(draft.groups[draft.focus[0]].name)+'</div><strong>'+text(c.note)+'</strong><button data-act="edit" class="smallbtn">'+icon('pen')+' Edit cause</button></div>'+
 c.why.map((v,i)=>'<div class="why" id="line'+i+'"><b class="number">'+(i+2)+'</b><div><label for="why'+i+'">Why did that happen?</label><textarea rows="2" id="why'+i+'" data-why="'+i+'" maxlength="420" placeholder="What led to that?">'+text(v)+'</textarea></div></div>').join('')+
 '<div class="next"><button class="link" data-act="map">Back to fishbone</button><button class="primary" data-act="plan">Build action plan '+icon('arrow')+'</button></div></div>'
}
function refreshWhy(){
 const c=current();
 let prior=c.note,show=true;
 c.why.forEach((v,i)=>{
  by('line'+i).hidden=!show&&!v.trim()&&!c.why.slice(i+1).some(s=>s.trim());
  by('line'+i).querySelector('label').textContent=prior?'Why did that happen? “'+prior+'”':'What happened before that?';
  prior=v.trim();show=!!prior;
 })
}
const fieldNames=[['evidence','What supports or challenges this explanation?','Include observations or records. What else could explain the same result?'],['test','What will you try?','Describe one small change or check.'],['measure','How will you know if it helped?','What will you compare, and when?']];
function hypothesis(c){let answer=c.note;for(const v of c.why){if(!v.trim())break;answer=v.trim()}return answer}
function plan(){
 const c=current();
 return '<div class="flow"><h2>Put your idea to the test.</h2><p>This is a possible explanation based on your answers. Check it against the facts before deciding what to change.</p>'+choose()+
 '<div class="focus"><div class="kicker">Possible root cause</div><strong>'+text(hypothesis(c))+'</strong><button class="smallbtn" data-act="why">Review Five Whys '+icon('arrow')+'</button></div>'+
 '<div class="fields">'+fieldNames.map(([key,title,ph])=>'<label for="'+key+'">'+title+'</label><textarea rows="3" maxlength="1200" id="'+key+'" data-field="'+key+'" placeholder="'+ph+'">'+text(c[key])+'</textarea>').join('')+'<p>Your report includes the fishbone and the notes for every cause you explored.</p></div>'+
 '<div class="next"><button class="link" data-act="map">Back to fishbone</button><div class="row"><button class="ghost" data-act="print">Print / PDF</button><button class="primary" data-act="download">Download report '+icon('arrow')+'</button></div></div></div>'
}
function report(){
 const c=current();
 let lines=['MINDTHORA   /   ROOT CAUSE FINDER',draft.example?'Worked example with fictional details':'Analysis notes','','Problem',draft.issue,'','FISHBONE'];
 draft.groups.forEach(g=>lines.push('',g.name,...(g.items.length?g.items.map(x=>'• '+x.note):['—'])));
 for(const {n,x} of [ ...paths().filter(p=>p.x===c),...paths().filter(p=>p.x!==c)]){
  if(x!==c&&!x.why.some(v=>v.trim())&&!fieldNames.some(([f])=>x[f].trim()))continue;
  lines.push('','','FIVE WHYS   /   '+draft.groups[n].name+(x===c?'   /   Selected cause':''),'1. '+x.note);
  x.why.forEach((v,i)=>{if(v.trim())lines.push((i+2)+'. '+v.trim())});
  lines.push('','Possible root cause to test',hypothesis(x),'','ACTION PLAN');
  fieldNames.forEach(([key,title])=>lines.push('',title,x[key].trim()||'Open question'))
 }
 return lines.join('\n')+'\n'
}
window.addEventListener('beforeprint',()=>{
 const out=by('printout');
 if(!out||!draft||!current()||by('work').hidden)return;
 out.replaceChildren();
 const title=document.createElement('h2'),body=document.createElement('div');
 title.textContent='Mindthora   /   Root Cause Finder';
 body.textContent=report().split('\n').slice(1).join('\n');
 const temp=document.createElement('div');temp.innerHTML=map();
 const chart=temp.querySelector('.map');
 chart.querySelectorAll('button.smallbtn,svg').forEach(el=>el.remove());
 chart.querySelectorAll('button').forEach(b=>{const label=document.createElement('div');label.className=b.className;label.textContent=b.textContent;b.replaceWith(label)});
 out.append(title);
 if(paths().length<=10 && draft.issue.length+paths().reduce((sum,p)=>sum+p.x.note.length,0)<440)out.append(chart);
 out.append(body)
});
function download(){
 const url=URL.createObjectURL(new Blob([report()],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='Mindthora-analysis.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000)
}
by('step').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.add!==undefined)return openNew(+d.add);
 if(d.rename!==undefined){
  const group=draft.groups[+d.rename];ask({title:'Rename branch',label:'Category',value:group.name,hint:'Choose a label that fits your situation.',max:42,action:v=>{group.name=v;run(0,false)}});return
 }
 if(d.focus){draft.focus=d.focus.split(',').map(Number);run(0,false);by('step').querySelector('.chosen').focus({preventScroll:true});return}
 if(d.act==='edit')editCause();
 if(d.act==='map')run(0);
 if(d.act==='why')run(1);
 if(d.act==='plan')run(2);
 if(d.act==='download')download();
 if(d.act==='print')window.print()
});
by('step').addEventListener('input',e=>{
 const d=e.target.dataset;
 if(d.why!==undefined){current().why[+d.why]=e.target.value;refreshWhy()}
 if(d.field)current()[d.field]=e.target.value;
 save()
});
by('step').addEventListener('change',e=>{if(e.target.id==='changeFocus'){draft.focus=e.target.value.split(',').map(Number);run(draft.step,false)}});
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>run(+b.dataset.tab));
by('editIssue').onclick=()=>ask({title:'Edit your problem',label:'Problem',value:draft.issue,hint:'Your existing branches and notes will stay in place.',action:v=>{draft.issue=v;run(draft.step)}});
by('reset').onclick=()=>ask({title:'Clear this analysis?',hint:'This removes the draft in this tab. Download a report first if you want to keep your notes.',button:'Clear draft',action:()=>{draft=null;showHome();by('problem').focus()}});
by('problem').oninput=()=>by('problem').setCustomValidity('');
by('start').onsubmit=e=>{
 e.preventDefault();const value=by('problem').value.trim();
 if(!value){by('problem').setCustomValidity('Describe the problem first.');by('problem').reportValidity();return}
 newDraft(blank(value))
};
by('sample').onclick=()=>newDraft(sample(0));
document.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>newDraft(sample(+b.dataset.example)));
by('leave').onclick=showHome;by('resume').onclick=()=>run(draft.step);
by('resume').hidden=!draft;
})();
