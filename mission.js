'use strict';
// Temporary feature pause. Re-enable alongside the Netlify AI routine handler.
const STUDY_INTELLIGENCE_ENABLED=false;
// Temporary pause: retain the complete resource library and database for later use.
const RESOURCES_ENABLED=false;
const $=id=>document.getElementById(id), esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), localDate=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`, fromDate=s=>new Date(s+'T12:00:00'), shift=(s,n)=>{let d=fromDate(s);d.setDate(d.getDate()+n);return localDate(d)}, today=()=>localDate(), fdate=s=>{if(!s)return '—';const d=fromDate(s);return isNaN(+d)?'Invalid Date':dateFormatter.format(d)}, num=x=>Number(x)||0, round=(x,d=1)=>Number(x).toFixed(d), pct=x=>x==null?'—':`${round(x*100)}%`, sum=(a,fn)=>a.reduce((s,x)=>s+fn(x),0), uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const dateFormatter=new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric'});
const clockFormatter=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
// Keep the header clock independent of dashboard rendering and cloud synchronization.
function updateHeaderClock(now=new Date()){
 const day=$('today'),clock=$('clockTime');
 if(day&&day.dateTime!==localDate(now)){day.dateTime=localDate(now);day.textContent=dateFormatter.format(now);}
 if(clock){const value=clockFormatter.format(now);if(clock.textContent!==value){clock.textContent=value;clock.dateTime=value;}}
}
function startHeaderClock(){
 updateHeaderClock();
 if(typeof window.setInterval==='function')window.setInterval(()=>{if(!document.hidden)updateHeaderClock();},1000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateHeaderClock();});
}

// Durations are presented as elapsed HH:MM:SS, with unbounded display hours.
// Keep decimal hours/minutes in persisted records and existing import/export format.
function duration(value,unit=3600){
 if(value==null||value===''||!Number.isFinite(Number(value))||Number(value)<0)return '—';
 const sec=Math.round(Number(value)*unit);
 if(!Number.isSafeInteger(sec))return '—';
 return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':');
}
function durationValue(value,unit=3600){const v=duration(value,unit);return v==='—'?'':v;}
function parseDuration(value,unit=3600,previous=null){
 const raw=String(value??'').trim();
 if(!raw)return null;
 const match=/^(\d{1,6}):([0-5]\d):([0-5]\d)$/.exec(raw);
 if(!match)return NaN;
 const seconds=Number(match[1])*3600+Number(match[2])*60+Number(match[3]);
 const n=seconds/unit;
 return previous!=null&&Number.isFinite(Number(previous))&&duration(previous,unit)===duration(n,unit)?Number(previous):n;
}
const durationAttrs='placeholder="HH:MM:SS" pattern="[0-9]{1,6}:[0-5][0-9]:[0-5][0-9]" maxlength="12" title="Elapsed duration in HH:MM:SS"';
function durationField(key,label,value,unit=3600,required=false){return smartMockField(key,label+' (HH:MM:SS)','text',durationValue(value,unit),durationAttrs+(required?' required':''));}
const KEY='mission2027.v1', subjects=['Mathematics','Reasoning','General Awareness','General Science','Technical / Computers','English','Current Affairs','Revision / Mock / CBAT'], bases=[2,1,1,.75,1.25,1,.5,.5], exams=['RRB JE','RRB Section Controller','RRB SSE','RRB Technician Grade I','RRB Technician Grade III','RRB Station Master','RRB NTPC Graduate','RRB NTPC Under Graduate','RRB Isolated Categories','SSC CGL'], cal=[['March','JE / DMS / CMA','JE and DMS likely; CMA normally not eligible'],['April','Section Controller','Graduate qualification; check medical'],['May','Senior Section Engineer (TES)','Await qualification and syllabus'],['June','Technicians','Grade I Signal likely; Grade III trade-specific'],['June','Station Master','Graduate qualification; verify new CEN'],['July','NTPC Graduate','Graduate degree; post-wise skill and medical'],['August','NTPC Undergraduate','Check 12th or recognized equivalent'],['August','Paramedical','Specialized qualification required'],['September','Isolated Categories','Post-specific eligibility']];
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
const milestones=['Arithmetic, English foundations and electronics basics','Finish arithmetic and core grammar; digital electronics','JE technical PYQs & common CBT practice','Section Controller aptitude and CBAT practice','Technical consolidation; review SSE CEN','Technician science and Station Master aptitude','NTPC CBT and SSC sectional practice','NTPC UG and CGL full-length practice','Review eligible isolated categories and weak areas','Timed papers and revision','Later-stage practice, typing / CBAT and document readiness','Consolidate results and next recruitment stages'];
const defaults=[['Shared','Mathematics','Fractions, simplification, number system'],['Shared','Mathematics','Percentage, ratio, proportion, averages'],['Shared','Mathematics','Profit/loss, interest, mixtures'],['Shared','Mathematics','Time & work, speed/distance, trains'],['Shared','Mathematics','Algebra, geometry, mensuration, trigonometry'],['Shared','Reasoning','Analogy, series, coding, arrangements'],['Shared','Reasoning','Syllogism, data interpretation, logical reasoning'],['Shared','General Awareness','History, polity, geography, economics'],['Shared','General Science','Physics, chemistry, biology (school level)'],['Shared','Current Affairs','Daily and monthly current affairs revision'],['RRB','Technical / Computers','Electrical fundamentals, circuits, magnetism'],['RRB','Technical / Computers','Semiconductors, devices, amplifiers, rectifiers'],['RRB','Technical / Computers','Digital logic, ICs, memory, microprocessors'],['RRB','Technical / Computers','Measurement, communication, optical fibre'],['RRB','Technical / Computers','Computer applications and networking'],['RRB','Reasoning','Section Controller analytical and logical capability'],['RRB','Revision / Mock / CBAT','Station Master / Section Controller CBAT'],['SSC CGL','English','Grammar, error detection, sentence improvement'],['SSC CGL','English','Vocabulary, idioms, one-word substitution'],['SSC CGL','English','Reading comprehension and cloze tests'],['SSC CGL','Technical / Computers','Computer knowledge and typing / DEST practice'],['SSC CGL','Mathematics','Advanced math, data interpretation and timed practice'],['SSC CGL','Revision / Mock / CBAT','Tier-I and Tier-II mocks; verify current CEN pattern']];
const avatarOptions=[['navy','Navy initials',''],['teal','Teal initials',''],['plum','Plum initials',''],['amber','Amber initials',''],['slate','Slate initials',''],['compass','Navigator','✥'],['star','Achiever','✦'],['focus','Focus','◎']];
const blankProfile=()=>({name:'',displayName:'',avatar:'navy',degree:'',category:'',dob:'',region:'',goal:'',shareComparison:false,preferredExams:[],personalPatterns:[]});
// Legacy applications array is kept solely to preserve existing records and old imports/backups.
const blank=()=>({version:1,profile:blankProfile(),settings:{target:8,weeklyMocks:2,window:30,accuracy:.90,score:.85,cbat:42},mistakes:[],examDates:[],study:[],mocks:[],sections:[],cbat:[],applications:[],topics:defaults.map((x,i)=>({id:'topic-'+i,family:x[0],subject:x[1],name:x[2],status:'Not started',pyqs:0})),imported:null});
let state;try{state=window.MISSION_CONFIG?.requireAuth?blank():JSON.parse(localStorage.getItem(KEY))||blank()}catch{state=blank()}if(!state.settings||!Array.isArray(state.study))state=blank();state.settings={...blank().settings,...state.settings};let view='overview',filter={exam:'All',stage:'All',type:'All',subject:'All',period:'Settings',date:today(),topic:'All'},editing=null;const pages=[['overview','◈','Overview'],['study','◷','Daily study'],['mocks','▤','Mock Test'],['analytics','▥','Performance analytics'],['intelligence','✦','Study intelligence'],['compare','⇄','Compare progress'],['syllabus','▧','Syllabus & revision'],['notebook','▤','Mistake notebook'],['cbat','◎','CBAT practice'],['resources','▧','Resources'],['calendar','▦','2027 calendar'],['profile','◉','My profile'],['settings','⚙','Settings & data']].filter(p=>(STUDY_INTELLIGENCE_ENABLED||p[0]!=='intelligence')&&(RESOURCES_ENABLED||p[0]!=='resources'));
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').classList.remove('on'),4000)}function persist(){if(window.MissionCloud?.enabled){try{state=validateBackup(state);return window.MissionCloud.save(state)}catch(e){toast('Could not save: '+e.message);return false;}}try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch(e){toast('Storage unavailable or full. Export a backup before closing.');return false}}
const dateOK=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')&&!isNaN(+fromDate(v)), within=(r,days)=>rollingRange(days)(r);
function rollingRange(days){const end=today(),start=shift(end,1-days);return r=>r.date>=start&&r.date<=end&&dateOK(r.date);}
const examRule=e=>e==='SSC CGL'?{marks:2,penalty:.5}:{marks:1,penalty:1/3};
function scoring(r){let {total,attempted,correct,wrong}=r;if([total,attempted,correct,wrong].some(v=>v==null||v===''||!Number.isInteger(Number(v))))return null;total=Number(total);attempted=Number(attempted);correct=Number(correct);wrong=Number(wrong);let rule=examRule(r.exam),marks=Number(r.marks??rule.marks),penalty=Number(r.penalty??rule.penalty);if(total<=0||attempted<0||correct<0||wrong<0||attempted>total||correct+wrong!==attempted||marks<=0||penalty<0||!Number.isFinite(marks)||!Number.isFinite(penalty))return null;let computedNet=correct*marks-wrong*penalty,net=computedNet,estimated=false,rawEntered=false;if(r.entryMode==='automatic'&&r.enteredScore!=null&&r.enteredScore!==''&&Number.isFinite(Number(r.enteredScore))){net=Number(r.enteredScore);rawEntered=true;if(net < -attempted*penalty-.005000001||net > attempted*marks+.005000001||(!attempted&&net!==0))return null;estimated=Math.abs(computedNet-net)>.005000001||[correct-1,correct+1].some(c=>c>=0&&c<=attempted&&Math.abs(c*marks-(attempted-c)*penalty-net)<=.005000001);}return {net,computedNet,estimated,rawEntered,skipped:total-attempted,max:total*marks,pct:net/(total*marks),acc:attempted?correct/attempted:null,coverage:attempted/total,marks,total,correct,attempted,wrong}}
function stats(rows){let valid=rows.map(r=>({r,s:scoring(r)})).filter(x=>x.s);let a=sum(valid,x=>x.s.attempted),q=sum(valid,x=>x.s.total);return {estimated:valid.some(x=>x.s.estimated),count:valid.length,avg:valid.length?sum(valid,x=>x.s.pct)/valid.length:null,acc:a?sum(valid,x=>x.s.correct)/a:null,coverage:q?a/q:null,valid}}
function accuracyLabel(x){return (x?.estimated&&x.acc!=null?'≈ ':'')+pct(x?.acc)}
function scoreLabel(x,raw=false){return raw?String(x):round(x,2)}
function canonicalExam(e){const v=String(e??'').trim();return /^RRB\s+(?:JE\s*\/\s*DMS|DMS\s*\/\s*JE|JE|DMS)$/i.test(v)?'RRB JE':v;}
function examLabel(e){return canonicalExam(e)==='RRB JE'?'RRB JE / DMS':String(e??'');}
function examMatches(a,b){return canonicalExam(a)===canonicalExam(b);}
function recordType(r){return r._kind==='sections'?'Sectional':r.type||'Unknown';}
function allMockRecords(){return [...state.mocks.map(r=>({...r,_kind:'mocks'})),...state.sections.map(r=>({...r,_kind:'sections'}))];}
function sectionalRecords(){return [...state.sections,...state.mocks.filter(r=>r.type==='Sectional')];}
function recentMocks(days=state.settings.window,exam='All',stage='All'){const inRange=rollingRange(days);return state.mocks.filter(r=>r.type==='Full mock'&&inRange(r)&&(exam==='All'||examMatches(r.exam,exam))&&(stage==='All'||r.stage===stage))}
function studyOn(d){return sum(state.study.filter(x=>x.date===d),x=>num(x.hours))}function weights(){const inRange=rollingRange(state.settings.window),sectionals=sectionalRecords().filter(x=>inRange(x)&&scoring(x));let w=subjects.map((subject,i)=>{let v=sectionals.filter(x=>x.subject===subject),a=sum(v,x=>num(x.attempted)),c=sum(v,x=>num(x.correct)),acc=a?c/a:null;return {subject,acc,a,weight:bases[i]*(1+(acc==null?0:Math.max(0,state.settings.accuracy-acc)))}}),all=sum(w,x=>x.weight);return w.map(x=>({...x,hours:state.settings.target*x.weight/all}))}
function button(label,action,extra=''){return `<button class="btn ${extra}" data-action="${esc(action)}">${esc(label)}</button>`}function metric(label,value,sub,accent=false){return `<div class="card metric"><div class="label">${esc(label)}</div><div class="num ${accent?'accent':''} ${String(value).includes(':')?'duration-num':''}">${esc(value)}</div><small>${esc(sub)}</small></div>`}function intro(title,desc,action=''){return `<div class="page-intro"><div><h1>${esc(title)}</h1>${desc?`<p>${esc(desc)}</p>`:''}</div>${action}</div>`}function chip(t,cls=''){return `<span class="chip ${cls}">${esc(t)}</span>`}function table(headers,rows,empty='No records yet. Add a record or import your workbook.'){return `<div class="table-wrap"><table><thead><tr>${headers.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.join(''):`<tr><td colspan="${headers.length}" class="empty-state">${esc(empty)}</td></tr>`}</tbody></table></div>`}function row(cells){return `<tr>${cells.map(x=>`<td>${x}</td>`).join('')}</tr>`}function acts(k,r){return `<div class="actions"><button aria-label="Edit record" class="iconbtn" data-edit="${k}:${esc(r.id)}">Edit</button><button aria-label="Delete record" class="iconbtn" data-delete="${k}:${esc(r.id)}">×</button></div>`}function selectFilter(id,label,opts,v){return `<label>${esc(label)} <select data-filter="${id}">${opts.map(x=>`<option value="${esc(x)}" ${x===v?'selected':''}>${esc(id==='exam'?examLabel(x):id==='period'&&x==='Settings'?'Rolling window ('+state.settings.window+' days)':id==='period'&&x!=='All'?x+' days':x)}</option>`).join('')}</select></label>`}function sorted(a){return [...a].sort((a,b)=>(b.date||'').localeCompare(a.date||''))}
// Private, deterministic recommendations from the signed-in workspace. No external AI or data transfer.
let focusExam='All';
function intelligenceExams(){return [...new Set([...historyExams(),...state.study.map(r=>canonicalExam(r.exam)),...state.cbat.map(r=>canonicalExam(r.exam))].filter(Boolean))].sort((a,b)=>a.localeCompare(b));}
function focusRange(r,start,end){return dateOK(r.date)&&r.date>=start&&r.date<=end;}
function focusGroup(rows,sectional=false){
 const groups=new Map();
 for(const r of rows){const exam=canonicalExam(r.exam),stage=r.stage||'Unknown stage',subject=sectional?String(r.subject||'').trim():'';if(!exam||sectional&&!subject)continue;const key=JSON.stringify([exam,stage,subject]);if(!groups.has(key))groups.set(key,{exam,stage,subject,rows:[]});groups.get(key).rows.push(r);}
 return [...groups.values()].map(g=>({...g,metrics:stats(g.rows)}));
}
function focusTime(rows){return sum(rows,r=>{const h=Number(r.hours);return Number.isFinite(h)&&h>0&&h<=24?h:0;});}
function studyIntelligence(exam='All',end=today()){
 const days=Number(state.settings.window),start=shift(end,1-days),prevStart=shift(start,-days),prevEnd=shift(start,-1);
 const goal=state.settings.target,scoreTarget=state.settings.score,accuracyTarget=state.settings.accuracy;
 const scoped=r=>exam==='All'||examMatches(r.exam,exam),recent=r=>focusRange(r,start,end)&&scoped(r),full=state.mocks.filter(r=>r.type==='Full mock'&&recent(r)&&scoring(r)),sectional=sectionalRecords().filter(r=>recent(r)&&scoring(r)),study=state.study.filter(recent);
 const allFull=state.mocks.filter(r=>r.type==='Full mock'&&focusRange(r,shift(end,-6),end)&&scoring(r));
 const weekStudy=state.study.filter(r=>focusRange(r,shift(end,-7),shift(end,-1))),weekHours=focusTime(weekStudy),activeDays=new Set(weekStudy.filter(r=>focusTime([r])>0).map(r=>r.date)).size;
 const todayHours=focusTime(state.study.filter(r=>r.date===end)),remaining=Math.max(0,goal-todayHours);
 const recommendations=[],add=(r)=>recommendations.push(r);
 const label=g=>examLabel(g.exam)+' · '+g.stage+(g.subject?' · '+g.subject:'');
 const gap=(value,target)=>value==null?0:Math.max(0,target-value);
 const groups=focusGroup(full),sections=focusGroup(sectional,true);
 for(const g of sections){
  const m=g.metrics,attempts=sum(m.valid,v=>v.s.attempted),reliable=m.count>=2&&attempts>=20,accGap=gap(m.acc,accuracyTarget),scoreGap=gap(m.avg,scoreTarget);
  if(!accGap&&!scoreGap)continue;
  const subjectTime=focusTime(study.filter(r=>examMatches(r.exam,g.exam)&&r.subject===g.subject));
  const unassigned=focusTime(state.study.filter(r=>focusRange(r,start,end)&&!r.exam&&r.subject===g.subject));
  const coverageGap=gap(m.coverage,scoreTarget),accuracyFirst=accGap>=coverageGap&&accGap>0;
  const evidence=label(g)+' · '+m.count+' valid sectional '+(m.count===1?'test':'tests')+' · '+attempts+' attempts. Accuracy '+accuracyLabel(m)+' (target '+pct(accuracyTarget)+'), score '+pct(m.avg)+' (target '+pct(scoreTarget)+'). '+duration(subjectTime)+' logged for this exam and subject.'+(unassigned?' '+duration(unassigned)+' additional subject time has no exam assigned.':'');
  let action=reliable?(accuracyFirst?'Review incorrect answers by concept, practise accuracy without a timer, then repeat a timed sectional test.':'Practise timed question selection and review skipped questions, then repeat a comparable sectional test.'+(accGap?' Also review errors to protect accuracy.':'')):'Take another comparable sectional test and review the mistakes before treating this as a persistent weakness.';
  if(!attempts)action='Attempt a short diagnostic set in this subject, then log the result before judging accuracy.';
  add({key:'section:'+label(g),priority:(reliable?78:49)+Math.min(30,Math.max(accGap,scoreGap)*100),title:(reliable?'Focus on ':'Check your baseline in ')+g.subject,evidence,action,kind:'Sectional',page:'mocks',exam:g.exam,stage:g.stage,subject:g.subject,quality:reliable?'Repeated evidence':'Limited sample'});
 }
 for(const g of groups){
  const m=g.metrics,accGap=gap(m.acc,accuracyTarget),scoreGap=gap(m.avg,scoreTarget),reliable=m.count>=2;
  const evidence=label(g)+' · '+m.count+' full '+(m.count===1?'mock':'mocks')+' · score '+pct(m.avg)+' / '+pct(scoreTarget)+' target · accuracy '+accuracyLabel(m)+' / '+pct(accuracyTarget)+' target · coverage '+pct(m.coverage)+'.';
  const hasSections=sections.some(s=>s.exam===g.exam&&(s.stage===g.stage||s.stage==='Unknown stage'));
  if(accGap||scoreGap){
   const coverageGap=gap(m.coverage,scoreTarget),coverageLimited=coverageGap>0&&coverageGap>accGap;
   let action=coverageLimited?'Practise timed sets, prioritise questions you can solve confidently, and review skipped questions.'+(accGap?' Review wrong answers as well to improve accuracy.':''):accGap?'Analyse wrong answers and practise the weakest tested sections before the next full mock.':'Review the marks lost to wrong and skipped questions, then repeat a comparable timed mock.';
   if(!hasSections)action+=' Log a sectional diagnostic to identify which subject needs attention.';
   if(!reliable)action='Confirm this result with another comparable mock. '+action;
   add({key:'full:'+label(g),priority:(reliable?68:44)+Math.min(30,Math.max(accGap,scoreGap)*100),title:coverageLimited?'Improve question coverage in '+examLabel(g.exam):accGap?'Improve accuracy in '+examLabel(g.exam):'Raise mock score in '+examLabel(g.exam),evidence,action,kind:'Full mock',page:'mocks',exam:g.exam,stage:g.stage,quality:reliable?'Repeated evidence':'Limited sample'});
  }
  const timed=m.valid.map(v=>({actual:Number(v.r.minutes),expected:Number(v.r.expected)})).filter(v=>Number.isFinite(v.actual)&&v.actual>0&&Number.isFinite(v.expected)&&v.expected>0);
  const overruns=timed.filter(v=>v.actual>v.expected),ratio=timed.length?sum(timed,v=>v.actual)/sum(timed,v=>v.expected):0;
  if(timed.length>=2&&overruns.length>=2&&ratio>1.05)add({key:'timing:'+label(g),priority:64+Math.min(20,(ratio-1)*100),title:'Improve pacing in '+examLabel(g.exam),evidence:label(g)+' · '+overruns.length+' of '+timed.length+' timed mocks exceeded their expected duration. Total time was '+duration(sum(timed,v=>v.actual),60)+' vs '+duration(sum(timed,v=>v.expected),60)+' expected.',action:'Use the expected duration as a hard practice limit, checkpoint your pace during the test and review where time was lost.',kind:'Full mock',page:'mocks',exam:g.exam,stage:g.stage,quality:'Repeated evidence'});
  const previous=stats(state.mocks.filter(r=>r.type==='Full mock'&&examMatches(r.exam,g.exam)&&(r.stage||'Unknown stage')===g.stage&&focusRange(r,prevStart,prevEnd)));
  if(m.count>=2&&previous.count>=2&&previous.avg-m.avg>=.05){
   add({key:'trend:'+label(g),priority:67+Math.min(20,(previous.avg-m.avg)*100),title:'Investigate falling scores in '+examLabel(g.exam),evidence:label(g)+' · average score fell from '+pct(previous.avg)+' ('+previous.count+' mocks) to '+pct(m.avg)+' ('+m.count+' mocks) versus the preceding '+days+' days.',action:'Compare errors and test difficulty across these two periods, then repeat a mock of the same stage.',kind:'Full mock',page:'mocks',exam:g.exam,stage:g.stage,quality:'Repeated evidence'});
  }
 }
 // Unknown subjects are not inferred from overall scores. Recommend diagnostics instead.
 const candidates=exam==='All'?[...new Set([...preferredExams(),...study.map(r=>canonicalExam(r.exam)).filter(Boolean)])]:[exam];
 const withoutFull=candidates.filter(e=>!full.some(r=>examMatches(r.exam,e))).sort((a,b)=>focusTime(study.filter(r=>examMatches(r.exam,b)))-focusTime(study.filter(r=>examMatches(r.exam,a))));
 if(withoutFull.length){
  const next=withoutFull[0];
  add({key:'baseline',priority:full.length?35:63,title:'Establish a mock baseline for '+examLabel(next),evidence:'No valid full mock logged for '+examLabel(next)+' in the last '+days+' days.'+(withoutFull.length>1?' '+(withoutFull.length-1)+' other tracked exam(s) also lack a recent baseline.':''),action:'Take one representative full mock, log the score and duration, then use sectional tests to identify weak areas.',kind:'Full mock',page:'mocks',exam:next,quality:'More data needed'});
 }
 if(!sections.length&&(full.length||study.length||candidates.length)){
  const weak=[...groups].sort((a,b)=>(a.metrics.avg??1)-(b.metrics.avg??1))[0],target=weak?.exam||(exam!=='All'?exam:candidates[0]);
  add({key:'section-baseline',priority:full.length?66:43,title:'Identify your weak subjects',evidence:'No valid sectional test '+(exam==='All'?'is':'for this exam is')+' logged in the last '+days+' days. Full mock scores alone cannot identify individual subject weaknesses.',action:'Log comparable sectional tests for core subjects'+(target?' in '+examLabel(target):'')+'. Start with a subject you find difficult, then compare accuracy and score.',kind:'Sectional',page:'mocks',exam:target,quality:'More data needed'});
 }
 // CBAT: only complete, valid batteries; no conclusions from incomplete sessions.
 const cbat=state.cbat.filter(r=>recent(r)&&cbatResult(r)!=null),weakCbat=cbat.filter(r=>cbatResult(r)<state.settings.cbat).sort((a,b)=>cbatResult(a)-cbatResult(b))[0];
 if(weakCbat){const low=cbatResult(weakCbat),batteries=weakCbat.scores.slice(0,Number(weakCbat.count)).flatMap((v,i)=>v!=null&&v!==''&&Number(v)<state.settings.cbat?[i+1]:[]);
  add({key:'cbat',priority:88,title:'Strengthen CBAT practice for '+examLabel(weakCbat.exam),evidence:'A recent complete session ('+fdate(weakCbat.date)+') had minimum T-score '+low+' vs personal target '+state.settings.cbat+'.'+(batteries.length?' Below-target batteries: '+batteries.join(', ')+'.':''),action:'Practise the below-target batteries, then repeat a complete CBAT session.',page:'cbat',quality:'Recorded result'});
 }
 const due=state.topics.filter(t=>(t.status==='Revision due'||dateOK(t.next)&&t.next<=end)&&t.status!=='Not started'&&(exam==='All'||t.family==='Shared'||exam.startsWith('RRB')&&t.family==='RRB'||exam==='SSC CGL'&&t.family==='SSC CGL'));
 if(due.length)add({key:'revision',priority:57,title:'Clear pending revision',evidence:due.length+' topic'+(due.length===1?' is':'s are')+' due for revision: '+due.slice(0,3).map(t=>t.name).join('; ')+(due.length>3?' and more.':'.'),action:'Recall the topic without notes, solve a short question set, then update the revision status.',page:'syllabus',quality:'Revision tracker'});
 if(weekHours<goal*7){
  add({key:'routine',priority:weekHours?52:54,title:weekHours?'Improve study consistency':'Start logging study sessions',evidence:'Across all exams, '+duration(weekHours)+' of '+duration(goal*7)+' planned study time logged on '+activeDays+' of the last 7 completed days.',action:weekHours?'Schedule focused sessions within your daily target and log them when complete.':'Log the time you actually study so guidance can distinguish a missing record from a completed session.',page:'study',quality:'Study log'});
 }
 if(allFull.length<state.settings.weeklyMocks)add({key:'frequency',priority:50,title:'Work toward your weekly mock target',evidence:'Across all exams, '+allFull.length+' of '+state.settings.weeklyMocks+' valid full mocks logged in the rolling 7-day window, including today.',action:'Plan the remaining '+(state.settings.weeklyMocks-allFull.length)+' mock(s) across upcoming study days, allowing time to review errors.',page:'mocks',quality:'Mock history'});
 if(!recommendations.length)add({key:'maintain',priority:30,title:'Maintain your preparation routine',evidence:'No below-target signal was found in the selected recent records and tracked goals.',action:'Continue practising and reviewing mistakes; add more comparable results to improve the guidance.',page:'study',quality:'Recorded data'});
 const ranked=recommendations.sort((a,b)=>b.priority-a.priority||a.title.localeCompare(b.title));
 // Priorities are relative, not a predicted exam outcome. Allocate no more than the remaining goal.
 const planMinutes=Math.floor(remaining*60+1e-8),planCount=Math.min(3,ranked.length,planMinutes===0?3:Math.max(1,Math.floor(planMinutes/15))),budget=Math.min(planMinutes,planCount*45),plan=ranked.slice(0,planCount).map((r,i)=>({...r,minutes:Math.floor(budget/planCount)+(i<budget%planCount?1:0)}));
 return {days,start,end,full:stats(full),sectional:stats(sectional),studyHours:focusTime(study),todayHours,remaining,weekHours,activeDays,weekMocks:allFull.length,recommendations:ranked.slice(0,8),totalRecommendations:ranked.length,plan};
}
function focusSummary(){const m=studyIntelligence(),r=m.recommendations[0];return `<section class="card focus-summary"><div class="focus-summary-copy"><div class="focus-kicker">STUDY INTELLIGENCE · NEXT FOCUS</div><h2>${esc(r.title)}</h2><p>${esc(r.evidence)}</p><strong>${esc(r.action)}</strong></div><button class="btn primary" data-page="intelligence">View guidance ↗</button></section>`;}
function focusAction(r){return `<button class="btn small" data-page="${esc(r.page)}" ${r.exam&&r.page==='mocks'?`data-focus-exam="${esc(r.exam)}" data-focus-stage="${esc(r.stage==='Unknown stage'?'Unknown':r.stage||'All')}" data-focus-type="${esc(r.kind||'All')}" data-focus-subject="${esc(r.subject||'All')}"`:''}>${r.page==='mocks'?'View mock history':r.page==='cbat'?'View CBAT practice':r.page==='syllabus'?'View revision tracker':'View study log'} ↗</button>`;}
// AI chooses the subjects, order, task and time allocation. Only facts and validation are computed locally.
let routineBusy=null,routineError='',routineAttempt='',routineTimer=null;
function routinePrefs(){const p=state.aiDailyRoutine;return p&&typeof p==='object'?p:{};}
function routineQuotaDay(){return new Date(Date.now()+19800000).toISOString().slice(0,10);}
function routineLimited(p=routinePrefs()){return p.quotaDate===routineQuotaDay();}
function routineSnapshot(scope=focusExam,date=today()){
 const p=routinePrefs(),override=p.overrideDate===date&&Number.isInteger(p.overrideSeconds)&&p.overrideSeconds>=0&&p.overrideSeconds<=86400?p.overrideSeconds:null;
 const targetSeconds=override??Math.round(state.settings.target*3600),loggedSeconds=Math.round(focusTime(state.study.filter(r=>r.date===date))*3600),remainingSeconds=Math.max(0,targetSeconds-loggedSeconds);
 const start=shift(date,1-state.settings.window),prevStart=shift(start,-state.settings.window),recent=r=>focusRange(r,start,date),names=scope==='All'?(preferredExams().length?preferredExams():intelligenceExams()):[scope];
 const percent=v=>v==null?null:Math.round(v*1000)/10,minutes=h=>Math.round(h*60);
 const rows=allMockRecords().filter(r=>scoring(r)&&['Full mock','Sectional'].includes(recordType(r)));
 const data={date,budgetMinutes:Math.ceil(remainingSeconds/60),targetMinutes:minutes(targetSeconds/3600),loggedMinutes:minutes(loggedSeconds/3600),windowDays:state.settings.window,targets:{accuracy:percent(state.settings.accuracy),score:percent(state.settings.score),weeklyMocks:state.settings.weeklyMocks,cbat:state.settings.cbat},weeklyFullMocks:rows.filter(r=>recordType(r)==='Full mock'&&focusRange(r,shift(date,-6),date)).length,exams:[...new Set(names.map(canonicalExam))].slice(0,15).map(exam=>{
  const related=r=>examMatches(r.exam,exam),study=state.study.filter(r=>related(r)&&recent(r)),performance=[];
  const catalog=studyCatalogSubjects(exam),prior=studyPreviousSubjects(exam),sectionNames=rows.filter(r=>related(r)&&recordType(r)==='Sectional').map(r=>r.subject);
  const subjectList=[...new Set([...catalog,...prior,...sectionNames,...(catalog.length?[]:mockStudySubjects)].filter(v=>typeof v==='string'&&v.trim()&&v.length<=100))].slice(0,50);
  for(const type of ['Full mock','Sectional']){
   const relevant=rows.filter(r=>related(r)&&recordType(r)===type);
   const groups=focusGroup(relevant.filter(recent),type==='Sectional');
   for(const g of groups.slice(0,12)){
    const m=g.metrics,latest=sorted(g.rows)[0],before=stats(relevant.filter(r=>r.stage===g.stage&&(type==='Full mock'||r.subject===g.subject)&&focusRange(r,prevStart,shift(start,-1))));
    const time=g.rows.filter(r=>Number(r.minutes)>0&&Number(r.expected)>0);
    performance.push({type,stage:g.stage,subject:g.subject||null,count:m.count,score:percent(m.avg),accuracy:percent(m.acc),coverage:percent(m.coverage),previousScore:percent(before.avg),latestScore:percent(scoring(latest)?.pct),expectedMinutes:time.length?Math.round(sum(time,r=>Number(r.expected))/time.length):null,actualMinutes:time.length?Math.round(sum(time,r=>Number(r.minutes))/time.length):null,estimated:m.estimated});
   }
  }
  const cbat=sorted(state.cbat.filter(r=>related(r)&&recent(r)&&cbatResult(r)!=null)).slice(0,3).map(r=>({minimumT:cbatResult(r),scores:r.scores.slice(0,r.count)}));
  const revision=state.topics.filter(t=>(t.family==='Shared'||t.family===exam||t.family==='RRB'&&exam.startsWith('RRB'))&&subjectList.includes(t.subject)&&(t.status==='Revision due'||dateOK(t.next)&&t.next<=date||t.status==='In progress')).slice(0,6).map(t=>({subject:t.subject,status:t.status}));
  const examDate=null; // Applications tracking has been removed.
  return {exam,subjects:subjectList,study:subjectList.map(subject=>({subject,recentMinutes:minutes(focusTime(study.filter(r=>r.subject===subject))),todayMinutes:minutes(focusTime(study.filter(r=>r.subject===subject&&r.date===date)))})).filter(r=>r.recentMinutes||r.todayMinutes),performance,cbat,revision,examDate};
 }).filter(e=>e.subjects.length)};
 const signature=JSON.stringify({v:2,scope,targetSeconds,loggedSeconds,data});
 // Store only a fingerprint, not another copy of the study records.
 let hash=2166136261;for(let i=0;i<signature.length;i++){hash^=signature.charCodeAt(i);hash=Math.imul(hash,16777619);}
 return {data,targetSeconds,loggedSeconds,remainingSeconds,signature:(hash>>>0).toString(16)+':'+signature.length};
}
function routineValid(plan,s){return !!(plan&&typeof plan.summary==='string'&&plan.summary.trim()&&plan.summary.length<=650&&Array.isArray(plan.blocks)&&plan.blocks.length>=1&&plan.blocks.length<=10&&plan.blocks.every(b=>b&&s.data.exams.some(e=>e.exam===b.exam&&e.subjects.includes(b.subject))&&['Learn','Practice','Revision','Full mock','Sectional mock','Mock analysis','CBAT'].includes(b.activity)&&Number.isInteger(b.minutes)&&b.minutes>0&&typeof b.task==='string'&&b.task.trim()&&b.task.length<=420&&typeof b.reason==='string'&&b.reason.trim()&&b.reason.length<=420)&&sum(plan.blocks,b=>b.minutes)===s.data.budgetMinutes);}
function routineCard(){
 const s=routineSnapshot(),p=routinePrefs(),cached=p.planDate===today()&&p.scope===focusExam&&p.signature===s.signature&&routineValid(p.plan,s),valid=!!cached;
 const priorMinutes=Array.isArray(p.plan?.blocks)?sum(p.plan.blocks,b=>Number.isInteger(b?.minutes)?b.minutes:0):0;
 const hasOld=p.planDate===today()&&p.scope===focusExam&&priorMinutes>0&&priorMinutes<=1440&&routineValid(p.plan,{data:{...s.data,budgetMinutes:priorMinutes}});
 const busy=!!routineBusy,limited=routineLimited(p),error=routineError|| (limited?p.quotaMessage||'Daily AI generation limit reached. Try again tomorrow (IST).':'');
 const priorSeconds=Number.isInteger(p.planRemainingSeconds)&&p.planRemainingSeconds>0&&Math.ceil(p.planRemainingSeconds/60)===priorMinutes?p.planRemainingSeconds:priorMinutes*60;
 const planSeconds=valid?s.remainingSeconds:priorSeconds;
 const rows=(valid||hasOld)?p.plan.blocks.map((b,i)=>{const sec=b.minutes*60-(i===p.plan.blocks.length-1?priorMinutes*60-planSeconds:0);return `<div class="focus-plan-row ai-block"><span class="focus-order">${i+1}</span><div><div class="ai-block-meta">${esc(examLabel(b.exam))} · ${esc(b.activity)}</div><strong>${esc(b.subject)}</strong><p>${esc(b.task)}</p><small>${esc(b.reason)}</small></div><span class="focus-duration">${duration(sec,1)}</span></div>`}).join(''):'';
 const previous=!valid&&hasOld?`<details class="ai-previous-plan" open><summary><strong>Previous AI routine — outdated</strong> · ${duration(priorSeconds,1)} original budget</summary><p class="subtle">For reference only. Your study data or available time changed. This is not a new allocation of your remaining daily hours.</p><p class="ai-routine-summary">${esc(p.plan.summary)}</p>${rows}</details>`:'';
 return `<section class="card focus-plan ai-routine"><div class="head"><div><h2>AI daily routine</h2><p>${esc(fdate(today()))} · Gemini 3.5 Flash-Lite</p></div>${chip(valid?'Up to date':busy?'Generating':hasOld?'Needs update':'Not generated',valid?'':'gray')}</div>
 <div class="ai-routine-totals"><div><span>Today's total study budget</span><strong>${duration(s.targetSeconds,1)}</strong></div><div><span>Already logged · all exams</span><strong>${duration(s.loggedSeconds,1)}</strong></div><div><span>Remaining study time</span><strong>${duration(s.remainingSeconds,1)}</strong></div></div>
 <div class="ai-routine-controls"><label>Available study time today (HH:MM:SS)<input id="aiRoutineTime" value="${duration(s.targetSeconds,1)}" ${durationAttrs} ${busy?'disabled':''}></label><button data-action="ai-time" class="btn" ${busy?'disabled':''}>Apply</button><button data-action="ai-reset-time" class="btn" ${busy?'disabled':''}>Use daily target</button></div>
 <p class="subtle">Changing today's budget does not change Settings. Logged study time is subtracted only once.</p>
 <div class="ai-routine-controls ai-routine-actions"><button class="btn primary" data-action="ai-generate" ${busy||limited||!p.geminiConsent||!s.remainingSeconds||!s.data.exams.length?'disabled':''}>${busy?'Generating…':limited?'Daily limit reached':valid?'Regenerate routine':'Generate AI routine'}</button><label class="ai-auto"><input type="checkbox" data-ai-auto="true" ${p.auto===true&&p.geminiConsent===true?'checked':''} ${!p.geminiConsent?'disabled':''}> Auto-adjust when data changes</label></div>
 <label class="ai-auto ai-consent"><input type="checkbox" data-gemini-consent="true" ${p.geminiConsent===true?'checked':''} ${busy?'disabled':''}> I am 18 or older and agree to let Gemini process anonymized study summaries under its free-tier terms.</label>
 <p class="subtle">Google may use free-tier inputs and outputs to improve its products. Only public exam/subject labels, rounded scores and study-time summaries, revision counts and the remaining time budget are sent; custom labels, topic names, exact exam dates, account identity, notes and login credentials are not sent. <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer">Google Gemini terms</a>. Maximum 3 generation attempts per account per day (IST), including failures. Auto-adjust runs only while Study intelligence is open and data has changed.</p>
 ${error?`<p role="alert" class="ai-routine-alert">${esc(error)}</p>`:''}
 ${!s.remainingSeconds?'<p class="ai-routine-summary">Daily study budget reached. No further AI generation is needed.</p>':!s.data.exams.length?'<p class="ai-routine-summary">Choose a preferred exam with subjects before generating.</p>':valid?`<p class="ai-routine-summary">${esc(p.plan.summary)}</p>${rows}<div class="ai-routine-total"><strong>Total remaining study time</strong><strong>${duration(s.remainingSeconds,1)}</strong></div>`:busy?'<p role="status">AI is analysing your study history and creating your routine…</p>':hasOld?'<p class="ai-routine-summary">Your data or available time changed. Update the routine to get an AI plan for the new budget.</p>':'<p class="ai-routine-summary">Generate your personalized plan to see exactly what to study and for how long today. No rule-based plan is substituted.</p>'}
 ${previous}
 </section>`;
}
async function generateRoutine(manual=false){
 if(!STUDY_INTELLIGENCE_ENABLED||routineBusy||view!=='intelligence'||routineLimited())return;
 const s=routineSnapshot(),owner=window.MissionCloud?.accountInfo(),scope=focusExam;
 if(!s.remainingSeconds||!s.data.exams.length||routinePrefs().geminiConsent!==true)return;
 if(!owner?.ready||!window.MissionCloud?.generateRoutine){routineError='Sign in to generate an AI routine.';render();return;}
 if(JSON.stringify(s.data).length>16000){routineError='Study summary is too large. Select one focus exam.';render();return;}
 const key=owner.userId+':'+s.signature;
 if(!manual&&routineAttempt===key)return;
 routineAttempt=key;routineError='';const ticket={owner:owner.generation,key};routineBusy=ticket;render();
 try{
  const result=await window.MissionCloud.generateRoutine({...s.data,geminiConsent:true});
  const now=window.MissionCloud.accountInfo();
  if(now.generation!==owner.generation||now.userId!==owner.userId||!now.ready||scope!==focusExam||routineSnapshot().signature!==s.signature)return;
  if(!routineValid(result.plan,s))throw Error('AI returned an invalid time allocation. No routine was saved.');
  state.aiDailyRoutine={...routinePrefs(),plan:result.plan,planDate:s.data.date,scope,signature:s.signature,model:result.model,planRemainingSeconds:s.remainingSeconds};persist();
 }catch(err){if(window.MissionCloud.accountInfo().generation===owner.generation){routineError=err.message||'AI generation failed.';if(/daily limit of 3 AI generations|site-wide daily AI limit/i.test(routineError)){state.aiDailyRoutine={...routinePrefs(),quotaDate:routineQuotaDay(),quotaMessage:routineError};persist();}}}
 finally{if(routineBusy===ticket){routineBusy=null;if(view==='intelligence'&&window.MissionCloud.accountInfo().ready)render();}}
}
function maybeAutoRoutine(){
 clearTimeout(routineTimer);if(!STUDY_INTELLIGENCE_ENABLED||view!=='intelligence'||routineBusy||routinePrefs().auto!==true||routinePrefs().geminiConsent!==true||routineLimited())return;
 const s=routineSnapshot(),p=routinePrefs(),owner=window.MissionCloud?.accountInfo();
 if(!owner?.ready||!s.remainingSeconds||!s.data.exams.length||p.signature===s.signature&&p.planDate===today()&&p.scope===focusExam&&routineValid(p.plan,s)||routineAttempt===owner.userId+':'+s.signature)return;
 routineTimer=setTimeout(()=>{if(view==='intelligence'&&routinePrefs().auto===true&&routinePrefs().geminiConsent===true)void generateRoutine();},2000);
}
function setRoutineTime(reset=false){
 const seconds=reset?null:parseDuration($('aiRoutineTime')?.value,1);
 if(!reset&&(!Number.isInteger(seconds)||seconds<0||seconds>86400)){toast('Enter a valid duration from 00:00:00 to 24:00:00.');return;}
 state.aiDailyRoutine={...routinePrefs(),overrideDate:today(),overrideSeconds:seconds};routineError='';persist();render();
}
function intelligencePage(){
 const choices=intelligenceExams();if(focusExam!=='All'&&!choices.includes(focusExam))focusExam='All';
 const m=studyIntelligence(focusExam);
 return intro('Study intelligence','Personalised guidance based on your logged results, study time and targets.')+`<div class="filters"><label>Focus exam <select data-focus="exam">${mockOptions(['All',...choices],focusExam,true)}</select></label><span class="subtle">${m.days}-day rolling window · ${esc(fdate(m.start))} – ${esc(fdate(m.end))}</span></div>
 <div class="grid kpis">${metric('Recorded study time',duration(m.studyHours),'Selected exam and window',true)}${metric('Full mock score',pct(m.full.avg),m.full.count+' valid full mocks')}${metric('Sectional accuracy',accuracyLabel(m.sectional),m.sectional.count+' valid sectional tests')}${metric('Remaining daily study',duration(m.remaining),'All exams · today')}</div>
 ${routineCard()}
 <div class="head focus-section-heading"><div><h2>Performance signals</h2><p>Rule-based analysis, separate from the AI routine. Ordered by the size of the performance gap and strength of the recorded evidence.</p></div></div>
 <div class="grid focus-grid">${m.recommendations.map((r,i)=>`<section class="card focus-card ${i===0?'focus-first':''}"><div class="focus-card-top">${chip(i===0?'Top priority':r.quality,i===0?'warn':'gray')}${i===0?`<span class="subtle">${esc(r.quality)}</span>`:''}</div><h2>${esc(r.title)}</h2><p class="focus-evidence">${esc(r.evidence)}</p><p class="focus-action"><strong>Next step</strong> ${esc(r.action)}</p>${focusAction(r)}</section>`).join('')}</div>
 <p class="focus-note">Guidance is calculated from saved data, not predicted selection chances. Small samples are treated as provisional, missing records are not assumed to mean no preparation, and estimated correct/incorrect counts may affect accuracy. Weekly and daily targets are across all exams.</p>`;
}

function overview(){
 const d=today(),h=studyOn(d),days=state.settings.window,s=stats(recentMocks()),hist=sum(state.study.filter(x=>x.date<=d),x=>num(x.hours)),done=state.topics.filter(x=>x.status==='Done').length;
 const series=Array.from({length:7},(_,i)=>{let date=shift(d,i-6);return {date,h:studyOn(date)}}),max=Math.max(state.settings.target,...series.map(x=>x.h));
 const weekHours=sum(series,x=>x.h),weekMocks=stats(recentMocks(7)).count,goal=state.settings.target,syllabus=state.topics.length?done/state.topics.length:0;
 const newest=sorted(allMockRecords()).slice(0,5),preferred=preferredExams(),profile=normalProfile(state.profile),person=profile.displayName||profile.name||'';
 const cap=v=>Math.max(0,Math.min(100,v*100));
 const progress=[['Study today',h/goal,duration(h)+' / '+duration(goal),'amber'],['7-day full mocks',weekMocks/state.settings.weeklyMocks,weekMocks+' / '+state.settings.weeklyMocks,'blue'],['Syllabus completed',syllabus,done+' / '+state.topics.length,'coral']];
 return `<div class="dash-greeting"><div><p>Welcome back</p><h1>${person?esc(person):'Your preparation'}</h1></div><button class="btn" data-page="profile">Manage exams <span aria-hidden="true">↗</span></button></div>
 ${state.recovery?.adjustedSettings?.length?'<div class="notice"><p><strong>Import compatibility:</strong> Some imported settings were converted to valid values or restored to defaults. Study and test records were retained. Review Settings & data.</p></div>':''}
 ${STUDY_INTELLIGENCE_ENABLED?focusSummary():''}
 <div class="dash-grid"><div class="dash-column">
 <section class="dash-study"><div><p>Today's study</p><div class="dash-big">${duration(h)}<span>of ${duration(goal)} target</span></div><div class="dash-study-track"><i style="width:${cap(h/goal)}%"></i></div><p class="dash-study-caption">${h>=goal?'Daily target reached':duration(goal-h)+' to reach your target'}</p>${button('＋ Log study','study','dash-study-action')}</div><div class="dash-total"><span>Lifetime study</span><strong>${duration(hist)}</strong></div></section>
 <section class="card dash-exams"><div class="head"><div><h2>Your exams</h2><p>${preferred.length} selected · last ${days} days</p></div><button class="btn small" data-page="mocks">Mock Test ↗</button></div>
 ${preferred.length?`<div class="exam-cards">${preferred.map((e,i)=>{let m=stats(recentMocks(days,e));return `<button class="exam-tile" data-page="mocks" data-exam-link="${esc(e)}"><span class="exam-symbol exam-tone-${i%3}" aria-hidden="true">${e.startsWith('RRB')?'R':e.startsWith('SSC')?'S':esc(e[0]||'E')}</span><span class="exam-tile-copy"><strong>${esc(examLabel(e))}</strong><small>${m.count} full mock${m.count===1?'':'s'} · ${m.avg==null?'No scores yet':pct(m.avg)+' avg.'}</small><span class="track"><i style="width:${cap(m.avg??0)}%"></i></span></span><span aria-hidden="true">›</span></button>`}).join('')}</div>`:`<p class="subtle">Choose preferred exams to track your results here.</p><button class="btn primary" data-page="profile">Choose exams</button>`}</section>
 <section class="card dash-routine"><div class="head"><div><h2>Daily study plan</h2><p>Adaptive allocation · ${duration(goal)}</p></div><button class="btn small" data-page="study">View plan ↗</button></div>${weights().map(x=>`<div class="progress-line"><span class="progress-info">${esc(x.subject)}</span><span class="track"><i style="width:${x.hours/goal*100}%"></i></span><span class="progress-val">${duration(x.hours)}</span></div>`).join('')}</section>
 </div><div class="dash-column">
 <section class="card dash-statistics"><div class="head"><div><h2>Study statistics</h2><p>Last 7 days</p></div><span class="dash-period">${duration(weekHours)}</span></div><div class="bar-chart">${series.map(x=>`<div class="bar-col" title="${esc(fdate(x.date))}: ${duration(x.h)}"><span class="bar-val">${duration(x.h)}</span><div class="bar ${x.h?'':'empty'}" style="height:${Math.max(2,x.h/max*140)}px"></div><span>${fromDate(x.date).toLocaleDateString('en',{weekday:'short'})}</span></div>`).join('')}</div></section>
 <section class="card dash-progress"><div class="head"><div><h2>My progress</h2><p>Targets and syllabus</p></div></div><div class="dash-progress-body"><div class="progress-orbits" aria-hidden="true">${progress.map((r,i)=>`<div class="orbit orbit-${i}" style="--value:${cap(r[1])}%;--orbit-color:var(--dash-${r[3]})"></div>`).join('')}<div class="orbit-center"><b>${Math.round(h/goal*100)}%</b><small>Today</small></div></div><div class="orbit-legend">${progress.map(r=>`<div><i style="background:var(--dash-${r[3]})"></i><span><strong>${esc(r[2])}</strong><small>${esc(r[0])}</small></span></div>`).join('')}</div></div></section>
 <section class="card dash-performance"><div class="head"><div><h2>Mock performance</h2><p>Last ${days} days · full mocks</p></div><button class="btn small" data-page="analytics">Analytics ↗</button></div><div class="dash-performance-metrics"><div><small>Average score</small><strong>${pct(s.avg)}</strong><small>Target ${pct(state.settings.score)}</small></div><div><small>Weighted accuracy</small><strong>${accuracyLabel(s)}</strong><small>Target ${pct(state.settings.accuracy)}</small></div><div><small>Coverage</small><strong>${pct(s.coverage)}</strong></div></div><div class="canvas-wrap"><canvas id="trend" aria-label="Recent mock score trend"></canvas></div></section>
 </div></div>
 ${!state.imported&&!state.study.length&&!allMockRecords().length?`<div class="notice dash-import"><p><strong>No preparation history yet.</strong> Import your workbook or log your first session.</p>${button('Import workbook','import','primary')}</div>`:''}
 ${preparationOverview()}
 <section class="card dash-history"><div class="head"><div><h2>Recent mock records</h2><p>Full mocks, sectionals and actual exams</p></div></div>${table(['Date','Exam','Test','Net score','Accuracy'],newest.map(r=>{let x=scoring(r);return row([esc(fdate(r.date)),esc(examLabel(r.exam)),esc(r.name),x?scoreLabel(x.net,x.rawEntered):chip('Incomplete','warn'),x?accuracyLabel(x):'—'])}))}</section>`;
}
function studyPage(){let d=filter.date,entries=sorted(state.study.filter(r=>r.date===d)),h=studyOn(d),plan=weights();const extra=[...new Set(entries.map(r=>r.subject).filter(x=>x&&!plan.some(p=>p.subject===x)))];return intro('Daily study','',button('＋ Add study session','study','primary')+' <button class="btn" data-page="cbat">CBAT practice</button>')+`<div class="filters"><label>Date <input type="date" data-filter="date" value="${esc(d)}"></label><button class="btn small" data-action="today">Today</button></div><div class="grid kpis">${metric('Actual study time',duration(h),fdate(d),true)}${metric('Daily goal',duration(state.settings.target),'Across all exams')}${metric('Completion',pct(h/state.settings.target),'Actual / goal')}${metric('Sessions',entries.length,'Recorded on selected date')}</div><div class="grid split"><section class="card"><div class="head"><h2>Study session log</h2></div>${table(['Exam','Subject','Duration','Notes',''],entries.map(r=>row([r.exam?esc(examLabel(r.exam)):chip('Not specified','gray'),esc(r.subject),duration(r.hours),esc(r.notes),acts('study',r)])))}</section><section class="card"><h2>Today’s recommended allocation</h2>${table(['Subject','Planned time','Actual time','Accuracy'],[...plan.map(x=>row([esc(x.subject),duration(x.hours),duration(sum(entries.filter(r=>r.subject===x.subject),r=>num(r.hours))),accuracyLabel(x)])),...extra.map(subject=>row([esc(subject),'—',duration(sum(entries.filter(r=>r.subject===subject),r=>num(r.hours))),'—']))])}</section></div>`}
function activeMockDays(){return filter.period==='All'?null:filter.period==='Settings'?state.settings.window:Number(filter.period);}
// Keep complete filtered totals, but bound the number of rendered history rows.
const MOCK_PAGE_SIZE=50;let mockHistoryPage=0,mockHistoryKey='';
function mockPage(section=false){
 const activeType=section?'Sectional':filter.type,period=activeMockDays(),inRange=period===null?()=>true:rollingRange(period),all=allMockRecords(),availableExams=historyExams(),subjectList=[...new Set([...sectionSubjects,...all.map(r=>r.subject).filter(Boolean)])];
 const list=all.filter(r=>(filter.exam==='All'||examMatches(r.exam,filter.exam))&&(filter.stage==='All'||(r.stage||'Unknown')===filter.stage)&&(activeType==='All'||recordType(r)===activeType)&&(activeType!=='Sectional'||filter.subject==='All'||r.subject===filter.subject)&&inRange(r));
 const key=JSON.stringify([filter.exam,filter.stage,activeType,filter.subject,period]);if(key!==mockHistoryKey){mockHistoryPage=0;mockHistoryKey=key;}const pageCount=Math.max(1,Math.ceil(list.length/MOCK_PAGE_SIZE));mockHistoryPage=Math.max(0,Math.min(pageCount-1,mockHistoryPage));const offset=mockHistoryPage*MOCK_PAGE_SIZE,visible=sorted(list).slice(offset,offset+MOCK_PAGE_SIZE);
 const pagination=pageCount>1?`<div class="history-pagination"><span class="subtle" role="status">Showing ${offset+1}–${offset+visible.length} of ${list.length} records · Page ${mockHistoryPage+1} of ${pageCount}</span><div><button type="button" class="btn small" data-action="mock-prev" ${mockHistoryPage===0?'disabled':''}>Previous</button> <button type="button" class="btn small" data-action="mock-next" ${mockHistoryPage+1===pageCount?'disabled':''}>Next</button></div></div>`:'';
 const s=stats(list),types=['All','Full mock','Sectional','PYQ','Actual exam',...new Set(all.map(recordType).filter(v=>!['All','Full mock','Sectional','PYQ','Actual exam'].includes(v)))];
 return intro('Mock Test','')+`<div class="filters">${selectFilter('exam','Exam',['All',...availableExams,...(filter.exam!=='All'&&!availableExams.includes(filter.exam)?[filter.exam]:[])],filter.exam)}${selectFilter('type','Test type',types,activeType)}${selectFilter('stage','Stage',['All',...allStages()],filter.stage)}${activeType==='Sectional'?selectFilter('subject','Subject',['All',...subjectList],filter.subject):''}${selectFilter('period','Period',[...new Set(['Settings','7','30','90','365','All',filter.period])],filter.period)}</div><div class="grid kpis">${metric('Valid records',s.count,'Completed scored records')}${metric('Average score',pct(s.avg),'Percent of max marks',true)}${metric('Weighted accuracy',accuracyLabel(s),'Correct / attempted')}${metric('Question coverage',pct(s.coverage),'Attempted / total')}</div><section class="card" id="mockHistoryCard"><div class="head"><h2>Test history</h2><span class="subtle">${list.length} records</span></div>${table(['Date','Exam','Stage','Test type','Subject','Test','Total','Attempted','Correct','Wrong','Skipped','Net / max','Score %','Accuracy','Coverage','Time / target (HH:MM:SS)','Notes',''],visible.map(r=>{let x=scoring(r),type=recordType(r);return row([esc(fdate(r.date)),esc(examLabel(r.exam)),esc(r.stage||'Unknown'),esc(type),esc(type==='Sectional'?r.subject||'—':'—'),esc(r.name),esc(r.total),esc(r.attempted),x&&x.estimated?'≈ '+esc(r.correct):esc(r.correct),x&&x.estimated?'≈ '+esc(r.wrong):esc(r.wrong),x?x.skipped:'—',x?scoreLabel(x.net,x.rawEntered)+' / '+x.max:chip('Incomplete / check','warn'),x?pct(x.pct):'—',x?accuracyLabel(x):'—',x?pct(x.coverage):'—',duration(r.minutes,60)+' / '+duration(r.expected??(type==='Sectional'||r.entryMode==='automatic'?null:defaultDuration(r)),60),esc(r.notes||''),acts(r._kind,r)])}))}${pagination}</section>`;
}
function syllabusPage(){let actual=state.topics.filter(x=>filter.topic==='All'||x.family===filter.topic);let done=actual.filter(x=>x.status==='Done').length;return intro('Syllabus & revision','',button('＋ Add topic','topics','primary'))+revisionSummary()+`<div class="filters">${selectFilter('topic','Pathway',['All','Shared','RRB','SSC CGL'],filter.topic)}</div><div class="notice"><p><strong>${done} of ${actual.length} topics completed</strong> ${round(actual.length?done/actual.length*100:0,0)}% of displayed syllabus</p><div class="track"><i style="width:${actual.length?done/actual.length*100:0}%"></i></div></div>${subjects.map(subject=>{let items=actual.filter(x=>x.subject===subject);return items.length?`<section class="card topic-group"><div class="head"><h2>${esc(subject)}</h2><span class="subtle">${items.filter(x=>x.status==='Done').length}/${items.length}</span></div>${items.map(x=>`<div class="topic"><div><strong>${esc(x.name)}</strong><p>${esc(x.family)} · ${num(x.pyqs)} PYQs${x.next?' · Next revision '+esc(fdate(x.next)):''}</p></div><div class="actions"><select data-topic-status="${esc(x.id)}" aria-label="Topic status">${['Not started','In progress','Revision due','Done'].map(s=>`<option ${s===x.status?'selected':''}>${s}</option>`).join('')}</select>${acts('topics',x)}</div></div>`).join('')}</section>`:''}).join('')}`}
function cbatResult(r){let values=(r.scores||[]).map(x=>x===''||x==null?null:Number(x)).filter(x=>x!=null&&Number.isFinite(x));let count=Number(r.count);if(count<1||count>5||values.length!==count)return null;return Math.min(...values)}function cbatPage(){let ok=state.cbat.filter(r=>cbatResult(r)!=null&&cbatResult(r)>=state.settings.cbat).length;return intro('CBAT practice','',button('＋ Log session','cbat','primary'))+`<div class="grid kpis">${metric('Sessions',state.cbat.length,'Practice and actual')}${metric('Meet benchmark',ok,`Every required battery ≥ ${state.settings.cbat}`,true)}${metric('Incomplete',state.cbat.filter(r=>cbatResult(r)==null).length,'Missing battery scores')}${metric('T-score benchmark',state.settings.cbat,'Prior rule, editable')}</div><section class="card">${table(['Date','Exam','Session','Battery T-scores','Min T','Result',''],sorted(state.cbat).map(r=>{let min=cbatResult(r);return row([esc(fdate(r.date)),esc(r.exam),esc(r.name),esc(r.scores.filter(x=>x!==null&&x!=='').join(' / ')),min??'—',min==null?chip('Incomplete','warn'):min>=state.settings.cbat?chip('Meets benchmark'):chip('Below benchmark','red'),acts('cbat',r)])}))}</section>`}
function monthStats(i){const prefix='2027-'+String(i+1).padStart(2,'0'),days=new Date(2027,i+1,0).getDate(),end=today(),hours=sum(state.study.filter(r=>r.date.startsWith(prefix)&&r.date<=end),r=>num(r.hours)),target=days*state.settings.target,ms=stats(state.mocks.filter(r=>r.date.startsWith(prefix)&&r.date<=end&&r.type==='Full mock'));return {hours,target,ms,mockTarget:mockGoalForDays(days)}}
// Use the weekly goal scaled to each calendar period and round up to a whole mock.
function mockGoalForDays(days){return Math.ceil(days*state.settings.weeklyMocks/7);}
function periodStats(start,end){const now=today(),inRange=r=>r.date>=start&&r.date<=end&&r.date<=now;return {hours:sum(state.study.filter(inRange),x=>num(x.hours)),ms:stats(state.mocks.filter(r=>inRange(r)&&r.type==='Full mock'))};}
function weeklyStats(start){let lo=start<'2027-01-01'?'2027-01-01':start,hi=shift(start,6)>'2027-12-31'?'2027-12-31':shift(start,6),days=Math.max(0,Math.round((fromDate(hi)-fromDate(lo))/864e5)+1);return {...periodStats(lo,hi),target:days*state.settings.target,mockTarget:mockGoalForDays(days)};}
function scoreTargetLabel(s){return pct(s.avg)+' / '+pct(state.settings.score);}
function accuracyTargetLabel(s){return accuracyLabel(s)+' / '+pct(state.settings.accuracy);}
function analyticsPage(){let days=state.settings.window,end=today(),inRange=rollingRange(days),rolling=stats(recentMocks()),invalid=allMockRecords().filter(r=>!scoring(r)).length,weekly=[];for(let d='2026-12-28';d<='2027-12-31';d=shift(d,7)){let w=weeklyStats(d);weekly.push(row([esc(fdate(d)),duration(w.hours)+' / '+duration(w.target),pct(w.hours/w.target),w.ms.count+' / '+w.mockTarget,scoreTargetLabel(w.ms),accuracyTargetLabel(w.ms)]));}
return intro('Performance analytics','')+
`<div class="grid kpis">${metric('2027 study time',duration(sum(state.study.filter(r=>r.date>='2027-01-01'&&r.date<='2027-12-31'&&r.date<=end),r=>num(r.hours))),'Year to date')}${metric(days+'-day study',duration(sum(state.study.filter(inRange),r=>num(r.hours))),'Rolling study total')}${metric('Rolling mock score',pct(rolling.avg),'Score target '+pct(state.settings.score)+' · accuracy '+accuracyLabel(rolling)+' / '+pct(state.settings.accuracy),true)}${metric('Incomplete / invalid',invalid,'Excluded from scored analytics')}</div><section class="card"><h2>Exam-wise rolling performance</h2>${table(['Exam','Valid mocks','Score / target','Accuracy / target','Coverage','Score status','Accuracy status'],historyExams().map(e=>{let x=stats(recentMocks(days,e));return row([esc(examLabel(e)),x.count,scoreTargetLabel(x),accuracyTargetLabel(x),pct(x.coverage),x.avg==null?'—':chip(x.avg>=state.settings.score?'At target':'Below target',x.avg>=state.settings.score?'':'warn'),x.acc==null?'—':chip(x.acc>=state.settings.accuracy?'At target':'Below target',x.acc>=state.settings.accuracy?'':'warn')])}))}</section><section class="card"><h2>Monthly milestone tracking</h2><p class="subtle">Targets use current settings. Mock goals are prorated by calendar days and rounded up.</p>${table(['Month','Time / target','Completion','Mocks / target','Score / target','Accuracy / target'],months.map((m,i)=>{let x=monthStats(i);return row([m,duration(x.hours)+' / '+duration(x.target),pct(x.hours/x.target),x.ms.count+' / '+x.mockTarget,scoreTargetLabel(x.ms),accuracyTargetLabel(x.ms)])}))}</section><section class="card"><h2>Weekly review</h2>${table(['Week commencing','Time / target','Completion','Mocks / target','Score / target','Accuracy / target'],weekly)}</section>`;}
function defaultDuration(r){if(r.exam==='SSC CGL')return r.stage==='Tier-I'?60:null;if(r.exam==='RRB Section Controller')return 120;if(canonicalExam(r.exam)==='RRB JE')return r.stage==='CBT-2'?120:90;return ['RRB NTPC Graduate','RRB NTPC Under Graduate','RRB Station Master','RRB Technician Grade I','RRB Technician Grade III'].includes(r.exam)?90:null;}
// Calendar source: Railway Board letter 2026/E(RRB)/25/32 (31 Dec 2026). Draft CEN proposal months, not application deadlines.
function calendarPage(){return intro('2027 recruitment calendar (provisional)','')+examDatesSection()+`<div class="grid calendar-grid">${months.map((m,i)=>{const monthly=monthStats(i);return `<section class="card month-card"><div class="head"><div><h3>${esc(m)}</h3><p>${esc(milestones[i])}</p></div></div><div class="progress-line"><span class="progress-info">Study time</span><span class="track"><i style="width:${Math.min(100,monthly.hours/monthly.target*100)}%"></i></span><span class="progress-val">${duration(monthly.hours)} / ${duration(monthly.target)}</span></div><p class="subtle">${monthly.ms.count} / ${monthly.mockTarget} valid mocks · avg ${scoreTargetLabel(monthly.ms)}</p>${cal.filter(x=>x[0]===m).map(x=>`<div class="event"><i></i><div><strong>${esc(x[1])}</strong><br><span class="subtle">${esc(x[2])}</span></div></div>`).join('')}</section>`}).join('')}</div>`}
function cleanPreferences(values){return [...new Set((Array.isArray(values)?values:[]).filter(v=>typeof v==='string').map(v=>canonicalExam(v).slice(0,120)).filter(Boolean))].slice(0,300);}
function cleanPersonalPatterns(values){return (Array.isArray(values)?values:[]).filter(p=>p&&typeof p.exam==='string'&&typeof p.stage==='string'&&typeof p.subject==='string'&&typeof p.type==='string'&&Number.isSafeInteger(p.total)&&p.total>0&&Number.isFinite(p.marks)&&p.marks>0&&Number.isFinite(p.penalty)&&p.penalty>=0&&(p.expected===null||Number.isFinite(p.expected)&&p.expected>0)).slice(-500).map(p=>({exam:canonicalExam(p.exam).slice(0,120),stage:p.stage.slice(0,120),subject:p.subject.slice(0,120),type:p.type.slice(0,40),total:p.total,marks:p.marks,penalty:p.penalty,expected:p.expected}));}
function preferredExams(){return cleanPreferences(state.profile?.preferredExams);}
function catalogNames(){return [...new Set([...exams,...patternCatalog.map(p=>p.exam),...preferredExams()].map(canonicalExam))].sort((a,b)=>a.localeCompare(b));}
function historyExams(){return [...new Set([...preferredExams(),...state.mocks.map(r=>r.exam),...state.sections.map(r=>r.exam)].map(canonicalExam).filter(Boolean))].sort((a,b)=>a.localeCompare(b));}
function preferredOptions(old){return [...new Set([...preferredExams(),...(old?.exam?[canonicalExam(old.exam)]:[])])];}
function examGroup(e){return /^(RRB|RPF)/.test(e)?'Railways':/^SSC /.test(e)?'SSC':/^UPSC /.test(e)?'UPSC':/^(IBPS|SBI|RBI|NABARD|SEBI|SIDBI|IRDAI|PFRDA|LIC|NIACL|UIIC|OICL|NICL|GIC)/.test(e)?'Banking & insurance':/^(WB|West Bengal|Kolkata|BPSC|UPPSC|MPPSC|RPSC|MPSC|GPSC|OPSC|APSC|TNPSC|Kerala|KPSC|APPSC|TSPSC|HPSC|UKPSC|JPSC|CGPSC|HPPSC|JKPSC|PPSC|Goa|Arunachal|Manipur|Meghalaya|Mizoram|Nagaland|Sikkim|Tripura|UPSSSC|Bihar|Rajasthan|UP Police|MP Police|Maharashtra|DSSSB|Delhi|Odisha|Jharkhand|Haryana|Punjab|Chandigarh)/.test(e)?'State & local':'Other public recruitment';}
function preferenceOption(e,checked=false){return `<label class="exam-choice" data-exam-name="${esc((examLabel(e)+(e==='RRB JE'?' RRB DMS':'')).toLowerCase())}" data-exam-group="${esc(examGroup(e))}"><input type="checkbox" name="preferredExams" value="${esc(e)}" ${checked?'checked':''}><span><strong>${esc(examLabel(e))}</strong><small>${esc(examGroup(e))} · ${patternCatalog.some(p=>examMatches(p.exam,e)&&usablePattern(p))?'Pattern available':'Custom pattern'}</small></span></label>`;}
function preferencePicker(p){const names=catalogNames(),groups=['All categories','Railways','SSC','UPSC','Banking & insurance','State & local','Other public recruitment'];return `<div class="profile-divider"></div><div class="head"><h2>Preferred exams</h2><span id="preferredCount" class="chip">${p.preferredExams.length} selected</span></div><p class="subtle">Choose the exams you prepare for. Study sessions and mock tests use your selected exams.</p><div class="exam-picker-controls"><label class="field">Search exams<input id="examSearch" type="search" placeholder="Search SSC, railway, banking, state PSC…"></label><label class="field">Category<select id="examGroup">${groups.map(g=>`<option>${g}</option>`).join('')}</select></label></div><div id="examChoices" class="exam-choices">${names.map(e=>preferenceOption(e,p.preferredExams.includes(e))).join('')}</div><p id="examNoMatches" class="subtle" hidden>No matching exams. Add a custom exam below.</p><div class="exam-add"><label class="field">Add an exam not listed<input id="customExamName" maxlength="120" placeholder="Exact exam name"></label><button type="button" class="btn" id="addCustomExam">Add exam</button></div>`;}
function updateExamPicker(){const box=$('examChoices');if(!box)return;const q=$('examSearch').value.trim().toLowerCase(),group=$('examGroup').value;let visible=0,count=0;box.querySelectorAll('.exam-choice').forEach(el=>{el.hidden=!(el.dataset.examName.includes(q)&&(group==='All categories'||el.dataset.examGroup===group));if(!el.hidden)visible++;if(el.querySelector('input').checked)count++;});$('preferredCount').textContent=count+' selected';$('examNoMatches').hidden=visible!==0;}
document.addEventListener('input',e=>{if(e.target.id==='examSearch')updateExamPicker();});
document.addEventListener('change',e=>{if(e.target.id==='examGroup'||e.target.name==='preferredExams')updateExamPicker();});
document.addEventListener('click',e=>{if(e.target.id!=='addCustomExam')return;const input=$('customExamName'),name=canonicalExam(input.value).slice(0,120);if(!name)return;const box=$('examChoices');let existing=[...box.querySelectorAll('input')].find(el=>el.value.toLowerCase()===name.toLowerCase());if(existing)existing.checked=true;else box.insertAdjacentHTML('afterbegin',preferenceOption(name,true));input.value='';$('examSearch').value='';$('examGroup').value='All categories';updateExamPicker();});
function normalProfile(p){let out=blankProfile();if(!p||typeof p!=='object')return out;for(const [k,n] of Object.entries({name:100,displayName:60,degree:100,category:40,dob:10,region:100,goal:150}))out[k]=typeof p[k]==='string'?p[k].trim().slice(0,n):'';if(out.dob&&!dateOK(out.dob))out.dob='';out.avatar=avatarOptions.some(x=>x[0]===p.avatar)?p.avatar:'navy';out.shareComparison=p.shareComparison===true&&!!out.displayName;out.preferredExams=cleanPreferences(p.preferredExams);out.personalPatterns=cleanPersonalPatterns(p.personalPatterns);return out;}
function displayIdentity(profile){let p=normalProfile(profile);return p.displayName||p.name||'My account';}
function avatarMarkup(profile,choice=null,size='small'){let p=normalProfile(profile),v=avatarOptions.find(x=>x[0]===(choice||p.avatar))||avatarOptions[0],name=p.displayName||p.name||'XamPilot',initial=name.split(/\s+/).filter(Boolean).slice(0,2).map(a=>Array.from(a)[0]).join('').toUpperCase();if(name==='XamPilot')initial='XP';return `<span class="account-avatar avatar-${v[0]} avatar-${size}" aria-hidden="true">${esc(v[2]||initial)}</span>`;}
function identityHeader(){let p=normalProfile(state.profile);if($('headerAvatar'))$('headerAvatar').innerHTML=avatarMarkup(p);if($('headerDisplayName'))$('headerDisplayName').textContent=displayIdentity(p);if($('accountToggle'))$('accountToggle').setAttribute('aria-label','Account menu for '+displayIdentity(p));}
function accountNav(){let p=normalProfile(state.profile);return `<div class="nav-label">Account</div><button class="nav-btn account-nav ${view==='profile'?'active':''}" data-page="profile" aria-label="My profile"><span class="account-nav-avatar">${avatarMarkup(p)}</span><span class="account-nav-copy"><strong>${esc(displayIdentity(p))}</strong><small>My profile</small></span><span class="account-nav-arrow" aria-hidden="true">›</span></button>`;}
function avatarPicker(p){return `<fieldset class="avatar-fieldset"><legend>Choose your avatar</legend><div class="avatar-picker">${avatarOptions.map(([key,label])=>`<label class="avatar-choice" title="${esc(label)}"><input type="radio" name="avatar" value="${key}" aria-label="${esc(label)}" ${p.avatar===key?'checked':''}><span class="avatar-option-inner">${avatarMarkup(p,key,'option')}<small>${esc(label)}</small></span></label>`).join('')}</div></fieldset>`;}
function updateAvatarPreview(){const form=$('profileForm');if(!form)return;let f=form.elements,p=normalProfile({name:f.name.value,displayName:f.displayName.value,avatar:f.avatar.value});if($('profileAvatar'))$('profileAvatar').innerHTML=avatarMarkup(p,null,'large');if($('profileIdentity'))$('profileIdentity').textContent=displayIdentity(p);form.querySelectorAll('.avatar-choice').forEach(x=>{let choice=x.querySelector('input').value,old=x.querySelector('.account-avatar');if(old)old.outerHTML=avatarMarkup(p,choice,'option');});}
function profilePage(){let p=normalProfile(state.profile),email=window.MissionCloud?.accountInfo().email||'';return intro('My profile','')+`<div class="profile-layout"><section class="card profile-summary"><div id="profileAvatar" class="profile-avatar-preview">${avatarMarkup(p,null,'large')}</div><h2 id="profileIdentity">${esc(displayIdentity(p))}</h2><p class="subtle">Your private account</p><span class="chip ${p.shareComparison?'':'gray'}">${p.shareComparison?'Comparison sharing enabled':'Private profile'}</span><div class="profile-divider"></div><p class="subtle">Only your chosen display name and aggregate preparation metrics are shared when you opt in. Your real name, email, date of birth, category and private workspace records stay private.</p></section><form id="profileForm" class="card profile-form"><h2>Personal details</h2>${avatarPicker(p)}<div class="formgrid"><label class="field">Full name<input name="name" maxlength="100" autocomplete="name" value="${esc(p.name)}"></label><label class="field">Email / user ID<input value="${esc(email)}" readonly></label><label class="field">Education / qualification<input name="degree" maxlength="100" placeholder="e.g. B.Tech CSE" value="${esc(p.degree)}"></label><label class="field">Category<select name="category">${['','UR','OBC-NCL','SC','ST','EWS','Prefer not to say',...(p.category&&!['UR','OBC-NCL','SC','ST','EWS','Prefer not to say'].includes(p.category)?[p.category]:[])].map(v=>`<option value="${esc(v)}" ${v===p.category?'selected':''}>${esc(v||'Not specified')}</option>`).join('')}</select></label><label class="field">Date of birth (optional)<input name="dob" type="date" max="${today()}" value="${esc(p.dob)}"></label><label class="field">Preferred RRB / SSC region<input name="region" maxlength="100" placeholder="e.g. Kolkata" value="${esc(p.region)}"></label></div>${preferencePicker(p)}<div class="profile-divider"></div><h2>Community comparison</h2><p class="subtle">Choose a nickname rather than your real name if you prefer. Comparisons are opt-in, and you can turn sharing off anytime.</p><label class="field">Public display name<input name="displayName" maxlength="60" value="${esc(p.displayName)}" placeholder="Your chosen nickname"></label><label class="share-toggle"><input type="checkbox" name="shareComparison" ${p.shareComparison?'checked':''}><span><strong>Share my comparison metrics</strong><small>Other participating users can see my display name, study hours, valid mock count, average score, weighted accuracy and coverage. They cannot see my private records.</small></span></label><p id="profileError" class="subtle" role="alert"></p><div class="form-actions"><button class="btn primary" type="submit">Save profile</button></div></form></div>${window.MissionCloud?.enabled?`<section class="card delete-account-card"><div><h2>Delete profile</h2><p>Permanently delete your XamPilot account and all saved preparation records. This cannot be undone.</p></div>${button('Delete profile','cloud-delete-profile','danger')}</section>`: ''}`;}
let compareRequest=0,compareFilter={days:'Settings',exam:'All',rank:'average_score'};
const rankingMetrics={average_score:{label:'Average mock score',kind:'percent'},weighted_accuracy:{label:'Weighted accuracy',kind:'percent'},coverage:{label:'Question coverage',kind:'percent'},study_hours:{label:'Study time (all exams)',kind:'duration'},valid_mocks:{label:'Valid full mocks',kind:'count'}};
function comparisonDays(){const days=Number(state.settings.window);return compareFilter.days==='Settings'?([7,30,90].includes(days)?days:30):Number(compareFilter.days);}
function rankMetric(key){return Object.hasOwn(rankingMetrics,key)?key:'average_score';}
function rankNumber(r,key){
 const value=r[key];if(value==null||value===''||!Number.isFinite(Number(value)))return null;
 const n=Number(value),kind=rankingMetrics[key].kind;
 if(kind==='percent')return Number((n*100).toFixed(1)); // ties at visible percentage precision
 if(kind==='duration')return Math.round(n*3600); // ties at visible HH:MM:SS precision
 return n;
}
function rankDisplay(r,key){if(rankNumber(r,key)==null)return '—';return rankingMetrics[key].kind==='percent'?pct(Number(r[key])):rankingMetrics[key].kind==='duration'?'≈ '+duration(r[key]):String(r[key]);}
function rankedParticipants(rows,key='average_score'){
 key=rankMetric(key);
 const list=rows.map(r=>({...r,rankValue:rankNumber(r,key)})).sort((a,b)=>a.rankValue==null?(b.rankValue==null?String(a.display_name).localeCompare(String(b.display_name)):1):b.rankValue==null?-1:b.rankValue-a.rankValue||String(a.display_name).localeCompare(String(b.display_name)));
 let rank=0,last=null;
 return list.map((r,i)=>{if(r.rankValue==null)return {...r,rank:null};if(i===0||r.rankValue!==last)rank=i+1;last=r.rankValue;return {...r,rank};});
}
function comparisonPage(){let p=normalProfile(state.profile);return intro('Compare progress','')+`${!p.shareComparison?`<section class="card compare-empty"><h2>Join the leaderboard when you’re ready</h2><p>Your records are private. Set a public display name and enable comparison sharing in My profile to see community rankings.</p><button class="btn primary" data-page="profile">Manage my profile</button></section>`:`<div class="filters"><label>Comparison window <select data-compare="days">${['Settings','7','30','90'].map(v=>`<option ${v===compareFilter.days?'selected':''} value="${v}">${v==='Settings'?([7,30,90].includes(Number(state.settings.window))?'Rolling window ('+state.settings.window+' days)':'Comparison default (30 days)'):v+' days'}</option>`).join('')}</select></label><label>Mock examination <select data-compare="exam">${['All',...historyExams(),...(compareFilter.exam!=='All'&&!historyExams().includes(compareFilter.exam)?[compareFilter.exam]:[])].map(v=>`<option ${v===compareFilter.exam?'selected':''} value="${esc(v)}">${esc(examLabel(v))}</option>`).join('')}</select></label><label>Rank by <select data-compare="rank">${Object.entries(rankingMetrics).map(([key,m])=>`<option value="${key}" ${key===rankMetric(compareFilter.rank)?'selected':''}>${esc(m.label)}</option>`).join('')}</select></label><button class="btn" data-action="compare-refresh">Refresh</button></div><div id="comparisonResults" role="status"><section class="card"><p>Loading shared metrics…</p></section></div>`}`;}
function renderLeaderboard(rows,key=compareFilter.rank){
 key=rankMetric(key);
 const ranked=rankedParticipants(rows,key),own=ranked.find(r=>r.is_you),count=ranked.filter(r=>r.rank!==null).length,peers=ranked.filter(r=>!r.is_you),leader=ranked.find(r=>r.rank===1),leaderCount=ranked.filter(r=>r.rank===1).length;
 const scoreBased=rankingMetrics[key].kind==='percent',ownRank=own?.rank!=null?'#'+own.rank:'Unranked';
 const peerValues=peers.filter(r=>rankNumber(r,key)!=null).map(r=>Number(r[key]));
 const peerAverage=peerValues.length?sum(peerValues,v=>v)/peerValues.length:null;
 const peerLabel=peerAverage==null?'No peer value yet':'Peer mean '+(rankingMetrics[key].kind==='count'?round(peerAverage,1):rankDisplay({[key]:peerAverage},key));
 const rankNote=count===0?'No comparable results yet':count===1?'Only one ranked participant':'Out of '+count+' ranked participants';
 const labels={average_score:'Mean score',weighted_accuracy:'Weighted accuracy',coverage:'Coverage',study_hours:'Study time',valid_mocks:'Valid full mocks'};
 const metrics=['study_hours','valid_mocks','average_score','weighted_accuracy','coverage'];const columns=[key,...metrics.filter(k=>k!==key)];
 const renderName=r=>esc(r.display_name)+(r.is_you?' '+chip('You'):'')+(scoreBased&&Number(r.valid_mocks)>0&&Number(r.valid_mocks)<3?' '+chip('Small sample','gray'):'');
 const rankRows=ranked.map(r=>{let cells=[r.rank==null?'<span class="subtle">—</span>':`<span class="leader-rank ${r.rank===1?'leader-first':''}">#${r.rank}</span>`,renderName(r),...columns.map(k=>k===key?`<strong class="leader-value">${esc(rankDisplay(r,k))}</strong>`:esc(rankDisplay(r,k)))];return `<tr${r.is_you?' class="leader-you"':''}>${cells.map(c=>`<td>${c}</td>`).join('')}</tr>`;});
 return `<div class="grid kpis leaderboard-kpis">${metric('Your rank',ownRank,own?.rank!=null?rankNote:'No value for this metric',true)}${metric('Your '+rankingMetrics[key].label.toLowerCase(),own?rankDisplay(own,key):'—',peerLabel)}${metric('Ranked participants',count,rows.length+' opted-in participants')}${metric('Leading value',leader?rankDisplay(leader,key):'—',leaderCount>1?leaderCount+' tied for first':leader?leader.display_name:'No ranked result',true)}</div>
 <section class="card leaderboard"><div class="head"><div><h2>Community leaderboard</h2><p>Ranked by ${esc(rankingMetrics[key].label.toLowerCase())} · ${comparisonDays()} days · ${esc(compareFilter.exam==='All'?'All exams':examLabel(compareFilter.exam))}</p></div></div>
 ${own&&!peers.length?'<p class="subtle">You are currently the only visible participant. Rankings will become meaningful as other users opt in and log results.</p>':''}
 ${table(['Rank','Display name',...columns.map(k=>labels[k]+(k===key?' ↓':''))],rankRows,'No opted-in participants yet.')}
 <p class="leaderboard-note">Highest value ranks first. Equal displayed values share the same rank; missing metrics remain unranked. Full-mock scores, accuracy and coverage are based on logged valid full mocks; fewer than three are marked as a small sample. Study time covers all exams regardless of the mock exam filter and is approximate (server rounds to 0.01 hour). Results are self-reported, may include estimated counts and different exam stages, and are not official examination ranks.</p></section>`;
}
async function loadComparison(){const el=$('comparisonResults');if(!el||!state.profile?.shareComparison)return;let ticket=++compareRequest,owner=window.MissionCloud?.accountInfo();try{if(!owner?.enabled||!owner.ready)throw Error('Sign in to view community comparisons.');let rows=await window.MissionCloud.compare(comparisonDays(),compareFilter.exam);if(ticket!==compareRequest||view!=='compare'||el!==$('comparisonResults')||owner.generation!==window.MissionCloud.accountInfo().generation)return;if(!Array.isArray(rows))throw Error('Comparison response was unavailable.');el.innerHTML=renderLeaderboard(rows);}catch(err){if(ticket===compareRequest&&el===$('comparisonResults'))el.innerHTML=`<section class="card compare-empty"><h2>Comparison unavailable</h2><p>${esc(err.message||'Unable to load comparison data.')}</p><button class="btn" data-action="compare-refresh">Try again</button></section>`;}}
document.addEventListener('input',e=>{if(e.target.closest('#profileForm')&&['name','displayName','avatar'].includes(e.target.name))updateAvatarPreview();});
document.addEventListener('change',e=>{if(e.target.closest('#profileForm')&&e.target.name==='avatar')updateAvatarPreview();});
document.addEventListener('submit',e=>{if(e.target.id!=='profileForm')return;e.preventDefault();let data=new FormData(e.target),p={};for(let k of Object.keys(blankProfile()))p[k]=k==='shareComparison'?data.has(k):k==='preferredExams'?data.getAll(k):k==='personalPatterns'?state.profile?.personalPatterns||[]:k==='goal'?state.profile?.goal||'':String(data.get(k)||'').trim();if(p.shareComparison&&!p.displayName){$('profileError').textContent='Choose a display name before enabling sharing.';return;}state.profile=normalProfile(p);persist();render();toast('Profile saved. Check cloud sync status.');});
function settingsPage(){let cloud=window.MissionCloud?.enabled;return intro('Settings & data','')+`<div class="grid settings-grid">${appearanceCard()}<section class="card"><h2>Study and scoring settings</h2><p>Personal target benchmarks, not official cutoffs. The rolling window is the default for personal mock history and analytics; community comparison supports 7, 30 or 90 days.</p>${[['target','Daily study target (HH:MM:SS)',1,24,.25],['weeklyMocks','Weekly full-mock target',1,50,1],['window','Rolling window (days)',1,365,1],['accuracy','Accuracy target (%)',1,100,1],['score','Score target (%)',1,100,1],['cbat','CBAT minimum T-score',1,100,1]].map(([k,text,min,max,step])=>`<label class="setting-row">${text}${k==='target'?`<input type="text" data-setting="target" ${durationAttrs} required value="${durationValue(state.settings.target)}">`:`<input type="number" data-setting="${k}" min="${min}" max="${max}" step="${step}" value="${['score','accuracy'].includes(k)?state.settings[k]*100:state.settings[k]}">`}</label>`).join('')}</section><section class="card"><h2>Import and backup</h2><p>Import the upgraded .xlsx workbook or a previously exported XamPilot JSON backup. Imports replace your active workspace after confirmation. Save a backup first.</p>${button('Import workbook / JSON','import','primary')} ${button('Export JSON backup','export')}<p>${state.imported?'Last imported: '+esc(state.imported):'No imported file yet.'}</p><p>${state.study.length} study sessions · ${state.mocks.length} mock records · ${state.sections.length} subject records</p></section><section class="card"><h2>Privacy & device access</h2><p>${cloud?'Signed in as '+esc(window.MissionCloud.accountInfo().email)+'. Your workspace is protected by per-user database policies.':'Local mode: data stays in this browser profile. Until Supabase is connected, sign-in and cross-device sync are unavailable.'}</p>${cloud?button('Retry sync','cloud-retry')+' '+button('Reload cloud version','cloud-reload')+' '+button('Sign out','cloud-signout')+' '+button('Import this browser’s old records','cloud-migrate'):''}</section><section class="card"><h2>Reset workspace</h2><p>Clears records in the active workspace. Export a backup before resetting.</p>${button('Clear workspace records','reset','danger')}</section></div>`}
function drawTrend(){
 const c=$('trend');if(!c)return;
 const rows=stats(recentMocks()).valid.sort((a,b)=>a.r.date.localeCompare(b.r.date)).slice(-15),box=c.getBoundingClientRect();
 if(!box.width||!box.height)return;
 const dpi=Math.min(2,window.devicePixelRatio||1);c.width=Math.round(box.width*dpi);c.height=Math.round(box.height*dpi);
 const ctx=c.getContext('2d');ctx.scale(dpi,dpi);
 const w=box.width,h=box.height,l=42,r=w-14,t=16,b=h-30,lo=Math.min(0,Math.floor(Math.min(0,...rows.map(v=>v.s.pct))*5)/5),hi=Math.max(1,Math.ceil(Math.max(1,...rows.map(v=>v.s.pct))*5)/5);
 const x=i=>rows.length===1?(l+r)/2:l+(r-l)*i/(rows.length-1),y=v=>b-(v-lo)/(hi-lo)*(b-t);
 const dark=window.XamShell?.isDark?.()===true,axisColor=dark?'#adb8bc':'#64748b',gridColor=dark?'#35434b':'#e5eaf2',lineColor=dark?'#8ab9e8':'#275a91';
 ctx.font='11px Inter, system-ui';ctx.fillStyle=axisColor;
 for(let i=0;i<=4;i++){const p=lo+(hi-lo)*i/4,yy=y(p);ctx.strokeStyle=gridColor;ctx.beginPath();ctx.moveTo(l,yy);ctx.lineTo(r,yy);ctx.stroke();ctx.fillText(Math.round(p*100)+'%',2,yy+4)}
 if(lo<0){ctx.strokeStyle='#a5b2c5';ctx.beginPath();ctx.moveTo(l,y(0));ctx.lineTo(r,y(0));ctx.stroke();}
 const targetY=y(state.settings.score);ctx.strokeStyle='#9ba7c2';ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(l,targetY);ctx.lineTo(r,targetY);ctx.stroke();ctx.setLineDash([]);
 if(!rows.length){ctx.textAlign='center';ctx.fillText('No recent full mocks',w/2,(b+t)/2);return}
 const line=()=>{ctx.beginPath();rows.forEach((v,i)=>i?ctx.lineTo(x(i),y(v.s.pct)):ctx.moveTo(x(i),y(v.s.pct)))};
 if(rows.length>1){const grad=ctx.createLinearGradient(0,t,0,b);grad.addColorStop(0,'rgba(66,91,212,.19)');grad.addColorStop(1,'rgba(66,91,212,.02)');line();ctx.lineTo(x(rows.length-1),y(0));ctx.lineTo(x(0),y(0));ctx.closePath();ctx.fillStyle=grad;ctx.fill();}
 line();ctx.strokeStyle=lineColor;ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
 rows.forEach((v,i)=>{ctx.fillStyle=lineColor;ctx.beginPath();ctx.arc(x(i),y(v.s.pct),3.7,0,2*Math.PI);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();if(i===0||i===rows.length-1){ctx.fillStyle=axisColor;ctx.fillText(v.r.date.slice(5),Math.max(l,Math.min(r-32,x(i)-12)),h-8)}});
}
// Resource library: shared published content, private reading progress, server-authorized publishing.
const RESOURCE_PAGE_SIZE=20, resourceCategories={'news':'Daily Important News','current-affairs':'Current Affairs','pyq':'PYQs'}, resourceKinds={article:'Article',paper:'Question paper',archive:'Official archive',notice:'Official notice'};
let resourceFilter={category:'updates',exam:'preferred',search:'',year:'',subject:'',stage:'',shift:'',mode:'all',page:0}, resourceRows=[], resourceAdmin=false, resourceRequest=0, resourceOwner='', resourceBusy=false;
function resetResourceSession(){resourceRequest++;resourceOwner='';resourceRows=[];resourceAdmin=false;resourceBusy=false;resourceFilter={category:'updates',exam:'preferred',search:'',year:'',subject:'',stage:'',shift:'',mode:'all',page:0};}
function resourceExams(){return [...new Set([...historyExams(),...preferredExams(),...exams.map(canonicalExam),'UPSC CSE','UPSC CDS','UPSC NDA','UPSC CAPF','SSC CHSL','SSC MTS','SSC CPO','SSC GD','WBPSC Clerkship','WBPSC WBCS'])].sort((a,b)=>a.localeCompare(b));}
function resourceOptions(items,selected){return items.map(([val,label])=>`<option value="${esc(val)}" ${selected===val?'selected':''}>${esc(label)}</option>`).join('');}
function safeResourceUrl(raw){try{const u=new URL(raw);return u.protocol==='https:'&&u.hostname&&!u.username&&!u.password?u.href:'';}catch{return '';}}
function isPyqCategory(k=resourceFilter.category){return k==='pyq'||k.startsWith('pyq:');}
function chooseResourceCategory(category){const changed=isPyqCategory(category)!==isPyqCategory();if(changed){resourceFilter={category,exam:isPyqCategory(category)?'all':'preferred',search:'',year:'',subject:'',stage:'',shift:'',mode:'all',page:0};}else{resourceFilter.category=category;resourceFilter.page=0;}}
function resourcePage(){const choices=resourceExams(),pyq=isPyqCategory();const sub=pyq?[['pyq','All PYQ resources'],['pyq:paper','Question papers'],['pyq:archive','Official archives'],['pyq:notice','Response-sheet notices']]:[['updates','All updates'],['news','Daily Important News'],['current-affairs','Current Affairs']];return intro('Resources','News, current affairs and previous-year question papers for your exams.')+`
 <div class="resource-library-nav" role="group" aria-label="Resource libraries">
 <button type="button" class="resource-library-tab ${!pyq?'selected':''}" data-resource-category="updates" aria-pressed="${!pyq}"><strong>Study updates</strong><span>Daily important news &amp; current affairs</span></button>
 <button type="button" class="resource-library-tab ${pyq?'selected':''}" data-resource-category="pyq" aria-pressed="${pyq}"><strong>PYQ Library</strong><span>Previous-year question papers</span></button>
 </div>
 <section class="card resource-toolbar">
 <div class="resource-heading"><h2>${pyq?'Previous-year question papers':'Study updates'}</h2></div>
 <div class="resource-tabs" role="group" aria-label="Resource category">${sub.map(([k,v])=>`<button type="button" class="btn ${resourceFilter.category===k?'primary':''}" data-resource-category="${esc(k)}" aria-pressed="${resourceFilter.category===k}">${esc(v)}</button>`).join('')}</div>
 <form id="resourceSearch" class="resource-filters">
 <label>Exam<select name="exam">${resourceOptions([['preferred','My preferred exams'],['all','All exams'],...choices.map(e=>[e,examLabel(e)])],resourceFilter.exam)}</select></label>
 <label>Search<input type="search" name="search" maxlength="120" value="${esc(resourceFilter.search)}" placeholder="Topic, exam or source"></label>
 <label>Year<input type="number" name="year" min="1990" max="2100" value="${esc(resourceFilter.year)}" placeholder="Any year"></label>
 <label>Subject<input name="subject" maxlength="120" value="${esc(resourceFilter.subject)}" placeholder="Any subject"></label>
 <label>Stage<input name="stage" maxlength="120" value="${esc(resourceFilter.stage)}" placeholder="CBT-1, Tier-I…"></label>
 <label>Shift<input name="shift" maxlength="80" value="${esc(resourceFilter.shift)}" placeholder="Any shift"></label>
 <button class="btn primary" type="submit">Apply filters</button><button class="btn" type="button" data-resource-reset>Reset</button></form>
 <div class="resource-tabs" role="group" aria-label="Resource collection"><button type="button" class="btn ${resourceFilter.mode==='all'?'primary':''}" data-resource-mode="all" aria-pressed="${resourceFilter.mode==='all'}">Browse</button><button type="button" class="btn ${resourceFilter.mode==='saved'?'primary':''}" data-resource-mode="saved" aria-pressed="${resourceFilter.mode==='saved'}">Bookmarks</button><span id="resourceAdminControls"></span></div>
 <p class="subtle">${pyq?'Paper links open the original official question paper. Archives and response-sheet notices are listed separately; candidate-only access may have expired.':'All-exam resources appear alongside your selected exams. Source links open the original material.'}</p></section>
 <div id="resourceResults" aria-live="polite"><section class="card"><p>Loading resources…</p></section></div>
 <dialog id="resourceEditor"><form id="resourceEditForm"><div class="dialog-head"><div><h2 id="resourceEditorTitle">Add resource</h2><p>Publish only verified, publicly shareable sources.</p></div><button type="button" class="iconbtn" data-resource-close aria-label="Close">×</button></div>
 <div class="resource-edit-grid">
 <label>Category<select name="category">${resourceOptions(Object.entries(resourceCategories),'news')}</select></label>
 <label>Resource type<select name="kind">${resourceOptions(Object.entries(resourceKinds),'article')}</select></label>
 <label class="wide">Title<input name="title" maxlength="180" required></label>
 <label class="wide">Summary<textarea name="summary" maxlength="2000" rows="4"></textarea></label>
 <label>Source name<input name="source_name" maxlength="120" required></label><label>Published/source date<input type="date" name="resource_date"></label>
 <label class="wide">HTTPS source URL<input type="url" name="source_url" maxlength="2048" required></label>
 <label class="wide">Exam tags (comma separated; blank means all exams)<input name="exam_tags" maxlength="1000" placeholder="SSC CGL, RRB NTPC Graduate" list="resourceExamList"><datalist id="resourceExamList">${choices.map(e=>`<option value="${esc(e)}"></option>`).join('')}</datalist></label>
 <label>Subject<input name="subject" maxlength="120"></label><label>Exam year<input type="number" name="exam_year" min="1990" max="2100"></label>
 <label>Stage<input name="stage" maxlength="120"></label><label>Shift<input name="shift" maxlength="80"></label>
 <label class="wide resource-check"><input type="checkbox" name="published"> Publish for all signed-in users (uncheck to save privately or unpublish)</label>
 </div><p id="resourceEditError" role="alert"></p><div class="form-actions"><button type="button" class="btn" data-resource-close>Cancel</button><button class="btn primary" type="submit">Save resource</button></div></form></dialog>`;}
function resourceRow(r){const url=safeResourceUrl(r.source_url),tags=Array.isArray(r.exam_tags)?r.exam_tags:[],id=esc(r.id),reading=['unread','read','revised'].includes(r.reading_status)?r.reading_status:'unread';return `<article class="card resource-card">
 <div class="resource-meta">${chip(resourceCategories[r.category]||'Resource','gray')}${chip(resourceKinds[r.kind]||'Link','gray')}${!r.published?chip('Unpublished','warn'):''}<span class="subtle">${r.resource_date?esc(fdate(r.resource_date)):'Undated source'}</span></div>
 <h2>${esc(r.title)}</h2><p>${esc(r.summary||'')}</p>
 <div class="resource-tags">${[tags.length?tags.map(examLabel).join(' · '):'All exams',r.subject,r.exam_year,r.stage,r.shift].filter(Boolean).map(v=>`<span class="subtle">${esc(v)}</span>`).join('')}</div>
 <div class="resource-footer"><span class="subtle">${esc(r.source_name)}</span>${url?`<a class="btn small" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${r.kind==='paper'?'Open question paper':r.kind==='archive'?'Browse archive':r.kind==='notice'?'Open notice':'Open source'} ↗</a>`:''}
 ${r.published?`<button class="btn small ${r.bookmarked?'primary':''}" type="button" data-resource-bookmark="${id}" aria-pressed="${!!r.bookmarked}">${r.bookmarked?'Bookmarked':'Bookmark'}</button><label class="resource-reading">Reading status<select aria-label="Reading status for ${esc(r.title)}" data-resource-reading="${id}">${resourceOptions([['unread','Unread'],['read','Read'],['revised','Revised']],reading)}</select></label>`:''}
 ${resourceAdmin&&resourceFilter.mode==='manage'?`<button class="btn small" type="button" data-resource-edit="${id}">Edit</button>`:''}</div></article>`;}
function resourcePayload(){const f=resourceFilter;return {p_category:f.category,p_exams:f.exam==='preferred'?preferredExams():f.exam==='all'?[]:[canonicalExam(f.exam)],p_search:f.search,p_year:f.year?Number(f.year):null,p_subject:f.subject,p_stage:f.stage,p_shift:f.shift,p_mode:f.mode,p_offset:f.page*RESOURCE_PAGE_SIZE,p_limit:RESOURCE_PAGE_SIZE+1};}
async function loadResources(){
 const el=$('resourceResults'),owner=window.MissionCloud?.accountInfo();if(!RESOURCES_ENABLED||!el||view!=='resources')return;
 const ownerKey=owner?.ready?owner.userId+':'+owner.generation:'';
 if(resourceOwner!==ownerKey){resourceOwner=ownerKey;resourceRows=[];resourceAdmin=false;resourceBusy=false;}
 const ticket=++resourceRequest;el.innerHTML='<section class="card"><p>Loading resources…</p></section>';
 try{
  if(!owner?.ready||!window.MissionCloud?.listResources)throw Error('Sign in to view shared resources.');
  const result=await window.MissionCloud.listResources(resourcePayload());
  if(ticket!==resourceRequest||view!=='resources'||el!==$('resourceResults')||resourceOwner!==ownerKey)return;
  resourceAdmin=result.admin===true;const controls=$('resourceAdminControls');
  controls.innerHTML=resourceAdmin?`<button type="button" class="btn ${resourceFilter.mode==='manage'?'primary':''}" data-resource-mode="manage">Manage resources</button> <button type="button" class="btn" data-resource-add>＋ Add resource</button>`:'';
  const rows=Array.isArray(result.rows)?result.rows:[]; const more=rows.length>RESOURCE_PAGE_SIZE;resourceRows=rows.slice(0,RESOURCE_PAGE_SIZE);
  if(!resourceRows.length&&resourceFilter.page>0){resourceFilter.page--;void loadResources();return;}
  el.innerHTML=resourceRows.length?`<div class="resource-grid">${resourceRows.map(resourceRow).join('')}</div>`:(isPyqCategory()?'<section class="card"><h2>No matching PYQ resources</h2><p class="subtle">Try all exams or check Official archives and Response-sheet notices. A publicly released paper may not be available for this exam.</p></section>':'<section class="card"><h2>No matching resources</h2><p class="subtle">Try another exam or clear the filters.</p></section>');
  if(resourceFilter.page||more)el.insertAdjacentHTML('beforeend',`<div class="history-pagination"><span class="subtle">Page ${resourceFilter.page+1}</span><div><button class="btn" data-resource-page="-1" ${!resourceFilter.page?'disabled':''}>Previous</button> <button class="btn" data-resource-page="1" ${!more?'disabled':''}>Next</button></div></div>`);
 }catch(err){if(ticket===resourceRequest&&view==='resources'&&el===$('resourceResults'))el.innerHTML=`<section class="card"><h2>Resources unavailable</h2><p>${esc(err.message||'Unable to load resources.')}</p><button class="btn" data-resource-retry>Retry</button></section>`;}
}
let resourceEditingId=null;
function openResourceEditor(r=null){if(!resourceAdmin||view!=='resources')return;const dialog=$('resourceEditor'),form=$('resourceEditForm');if(!dialog||!form)return;resourceEditingId=r?.id||null;form.reset();if(!r&&isPyqCategory()){form.elements.category.value='pyq';form.elements.kind.value='paper';}$('resourceEditorTitle').textContent=r?'Edit resource':'Add resource';$('resourceEditError').textContent='';for(const key of ['category','kind','title','summary','source_name','source_url','resource_date','subject','exam_year','stage','shift'])if(r&&r[key]!=null)form.elements[key].value=r[key];form.elements.exam_tags.value=r?.exam_tags?.join(', ')||'';form.elements.published.checked=r?.published===true;dialog.showModal();}
async function updateResourceReading(id,changes){if(resourceBusy||view!=='resources')return;const r=resourceRows.find(x=>x.id===id);if(!r||!r.published)return;const owner=resourceOwner;resourceBusy=true;try{await window.MissionCloud.setResourceProgress(id,{bookmarked:!!r.bookmarked,reading_status:r.reading_status||'unread',...changes});if(view==='resources'&&resourceOwner===owner)void loadResources();}catch(e){if(resourceOwner===owner){toast(e.message||'Could not save reading progress');if(view==='resources')void loadResources();}}finally{if(resourceOwner===owner)resourceBusy=false;}}
document.addEventListener('click',e=>{if(view!=='resources')return;const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('resourceCategory' in d){chooseResourceCategory(d.resourceCategory);render();}
 else if('resourceMode' in d){if(d.resourceMode==='manage'&&!resourceAdmin)return;resourceFilter.mode=d.resourceMode;resourceFilter.page=0;render();}
 else if('resourceReset' in d){const pyq=isPyqCategory();resourceFilter={category:pyq?'pyq':'updates',exam:pyq?'all':'preferred',search:'',year:'',subject:'',stage:'',shift:'',mode:'all',page:0};render();}
 else if('resourcePage' in d){resourceFilter.page=Math.max(0,resourceFilter.page+Number(d.resourcePage));void loadResources();}
 else if('resourceRetry' in d)void loadResources();
 else if('resourceBookmark' in d){const r=resourceRows.find(x=>x.id===d.resourceBookmark);if(r)void updateResourceReading(r.id,{bookmarked:!r.bookmarked});}
 else if('resourceAdd' in d)openResourceEditor();
 else if('resourceEdit' in d){const r=resourceRows.find(x=>x.id===d.resourceEdit);if(r)openResourceEditor(r);}
 else if('resourceClose' in d)$('resourceEditor')?.close();
});
document.addEventListener('change',e=>{if(view==='resources'&&e.target.dataset.resourceReading)void updateResourceReading(e.target.dataset.resourceReading,{reading_status:e.target.value});});
document.addEventListener('submit',async e=>{
 if(e.target.id==='resourceSearch'){e.preventDefault();const data=new FormData(e.target);for(const k of ['exam','search','year','subject','stage','shift'])resourceFilter[k]=String(data.get(k)||'').trim();resourceFilter.page=0;void loadResources();return;}
 if(e.target.id!=='resourceEditForm')return;e.preventDefault();if(!resourceAdmin||resourceBusy)return;
 const form=e.target,data=new FormData(form),payload={};for(const k of ['category','kind','title','summary','source_name','source_url','subject','stage','shift'])payload[k]=String(data.get(k)||'').trim();
 payload.source_url=safeResourceUrl(payload.source_url);payload.resource_date=String(data.get('resource_date')||'')||null;payload.exam_year=data.get('exam_year')?Number(data.get('exam_year')):null;payload.exam_tags=cleanPreferences(String(data.get('exam_tags')||'').split(',')).slice(0,30);payload.published=data.has('published');
 const err=$('resourceEditError');if(!payload.title||!payload.source_name||!payload.source_url){err.textContent='Enter a title, source name and valid HTTPS source link.';return;}
 const owner=resourceOwner;resourceBusy=true;const submit=form.querySelector('[type=submit]');submit.disabled=true;try{await window.MissionCloud.saveResource(resourceEditingId,payload);if(resourceOwner===owner&&view==='resources'){$('resourceEditor').close();toast('Resource saved');resourceFilter.page=0;void loadResources();}}catch(error){if(resourceOwner===owner&&err.isConnected)err.textContent=error.message||'Unable to save resource.';}finally{submit.disabled=false;if(resourceOwner===owner)resourceBusy=false;}
});

// Preparation tools: explicit personal dates and mistakes, computed reports from private workspace data.
const REVIEW_INTERVALS=[1,3,7,14,30], MISTAKE_REASONS=['Concept gap','Calculation error','Misread question','Time management','Guesswork','Forgotten fact','Other'];
const validDay=s=>dateOK(s)&&localDate(fromDate(s))===s;
function dayDifference(a,b){const asUTC=s=>Date.UTC(...s.split('-').map((v,i)=>Number(v)-(i===1?1:0)));return Math.round((asUTC(b)-asUTC(a))/86400000);}
function mistakes(){return Array.isArray(state.mistakes)?state.mistakes:[];}
function examDates(){return Array.isArray(state.examDates)?state.examDates:[];}
function revisionStatus(m,date=today()){return m.reviewStep>=REVIEW_INTERVALS.length?'Mastered':m.due<=date?'Due':'Scheduled';}
function reviewMistake(m,outcome,date=today()){
 if(!validDay(date)||!['again','remembered'].includes(outcome)||revisionStatus(m,date)!=='Due')return m;
 const next=outcome==='again'?0:Math.min(REVIEW_INTERVALS.length,m.reviewStep+1);
 return {...m,reviewStep:next,due:next===REVIEW_INTERVALS.length?null:shift(date,REVIEW_INTERVALS[next]),lastReviewed:date,reviewCount:(m.reviewCount||0)+1};
}
function validatePreparationData(x){
 for(const key of ['mistakes','examDates']){
  if(x[key]===undefined){x[key]=[];continue;}
  if(!Array.isArray(x[key]))throw Error('Invalid '+key+' in backup.');
  const ids=new Set();
  for(const r of x[key]){
   if(!r||typeof r!=='object'||typeof r.id!=='string'||!r.id||ids.has(r.id))throw Error('Invalid or duplicate '+key+' record.');ids.add(r.id);
   const required=(field,max)=>typeof r[field]==='string'&&r[field].trim()&&r[field].length<=max;
   if(!required('exam',120))throw Error('Invalid exam in '+key+'.');
   if(key==='mistakes'){
    if(!required('subject',120)||!required('question',4000)||!required('answer',4000)||!MISTAKE_REASONS.includes(r.reason)||!validDay(r.created)||!Number.isInteger(r.reviewStep)||r.reviewStep<0||r.reviewStep>REVIEW_INTERVALS.length||!Number.isSafeInteger(r.reviewCount)||r.reviewCount<0||!(r.reviewStep===REVIEW_INTERVALS.length?r.due===null:validDay(r.due))||!(r.lastReviewed===null||validDay(r.lastReviewed)))throw Error('Invalid mistake or revision record.');
    for(const k of ['topic','explanation','source'])if(typeof r[k]!=='string'||r[k].length>(k==='explanation'?4000:200))throw Error('Invalid mistake details.');
   }else if(!required('title',120)||!validDay(r.date)||!['Confirmed','Tentative'].includes(r.status)||typeof r.source!=='string'||r.source.length>2048||(r.source&&!safeResourceUrl(r.source)))throw Error('Invalid exam date.');
  }
 }
 return x;
}
function preparationExams(extra=[]){return [...new Set([...preferredExams(),...historyExams(),...extra].filter(Boolean).map(canonicalExam))].sort((a,b)=>a.localeCompare(b));}
function prepOptions(items,value){return items.map(v=>'<option value="'+esc(v)+'" '+(v===value?'selected':'')+'>'+esc(v==='All'?'All exams':examLabel(v))+'</option>').join('');}
let notebookFilter={exam:'All',status:'All',q:'',page:0},expandedMistakes=new Set(),readinessExam='',readinessStage='',heatYear=null;
function resetPreparationUI(){notebookFilter={exam:'All',status:'All',q:'',page:0};expandedMistakes.clear();readinessExam='';readinessStage='';heatYear=null;const dialog=$('prepDialog');if(dialog?.open)dialog.close();}
function notebookPage(){
 const all=mistakes(), due=all.filter(m=>revisionStatus(m)==='Due').length, mastered=all.filter(m=>revisionStatus(m)==='Mastered').length;
 const q=notebookFilter.q.toLowerCase(),rows=all.filter(m=>(notebookFilter.exam==='All'||examMatches(m.exam,notebookFilter.exam))&&(notebookFilter.status==='All'||revisionStatus(m)===notebookFilter.status)&&(!q||[m.question,m.subject,m.topic,m.reason,m.source].join(' ').toLowerCase().includes(q))).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')||b.created.localeCompare(a.created));
 const pageCount=Math.max(1,Math.ceil(rows.length/15));notebookFilter.page=Math.min(notebookFilter.page,pageCount-1);
 return intro('Mistake notebook','Save mistakes and review them at increasing intervals. Your records are private.','<button class="btn primary" data-prep="add-mistake">＋ Add mistake</button>')+
 '<div class="grid kpis">'+metric('Saved mistakes',all.length,'All subjects')+metric('Due for revision',due,'Review today',true)+metric('Mastered',mastered,'Five successful reviews')+'</div>'+
 '<form id="notebookFilters" class="filters"><label>Exam <select name="exam">'+prepOptions(['All',...preparationExams(all.map(m=>m.exam))],notebookFilter.exam)+'</select></label><label>Status <select name="status">'+['All','Due','Scheduled','Mastered'].map(s=>'<option '+(s===notebookFilter.status?'selected':'')+'>'+s+'</option>').join('')+'</select></label><label>Search <input type="search" name="q" maxlength="100" value="'+esc(notebookFilter.q)+'" placeholder="Subject, topic or mistake"></label><button type="submit" class="btn">Apply filters</button><button type="button" class="btn" data-prep="due-mistakes">Due today</button></form>'+
 (rows.length?'<div class="mistake-list">'+rows.slice(notebookFilter.page*15,(notebookFilter.page+1)*15).map(m=>mistakeCard(m)).join('')+'</div>':'<section class="card"><h2>No matching mistakes</h2><p class="subtle">Add an incorrect question or concept to start spaced revision, or change the filters.</p></section>')+
 (pageCount>1?'<div class="history-pagination"><span>Page '+(notebookFilter.page+1)+' of '+pageCount+'</span><div><button class="btn" data-prep="notebook-prev" '+(!notebookFilter.page?'disabled':'')+'>Previous</button> <button class="btn" data-prep="notebook-next" '+(notebookFilter.page>=pageCount-1?'disabled':'')+'>Next</button></div></div>':'');
}
function mistakeCard(m){
 const status=revisionStatus(m),open=expandedMistakes.has(m.id),id=esc(m.id);
 return '<article class="card mistake-card"><div class="head"><div><h2>'+esc(m.topic||m.subject)+'</h2><p>'+esc(examLabel(m.exam))+' · '+esc(m.subject)+' · '+esc(m.reason)+'</p></div>'+chip(status,status==='Due'?'warn':status==='Mastered'?'':'gray')+'</div><p class="mistake-question">'+esc(m.question)+'</p>'+
 '<div class="prep-meta"><span>'+esc(m.source||'Added '+fdate(m.created))+'</span><span>'+ (m.due?'Next review '+esc(fdate(m.due)):'Revision sequence complete')+'</span><span>'+m.reviewStep+' / 5 steps</span></div>'+
 (open?'<div class="mistake-answer"><strong>Correct answer / method</strong><p>'+esc(m.answer)+'</p>'+(m.explanation?'<strong>Explanation / lesson</strong><p>'+esc(m.explanation)+'</p>':'')+'</div>':'')+
 '<div class="prep-actions"><button class="btn small" data-prep="reveal-mistake" data-id="'+id+'" aria-expanded="'+open+'">'+(open?'Hide answer':'Reveal answer')+'</button>'+
 (open&&status==='Due'?'<button class="btn small" data-prep="review-again" data-id="'+id+'">Review again</button><button class="btn primary small" data-prep="review-remembered" data-id="'+id+'">Remembered</button>':'')+
 '<button class="btn small" data-prep="edit-mistake" data-id="'+id+'">Edit</button><button class="btn small danger" data-prep="delete-mistake" data-id="'+id+'">Delete</button></div></article>';
}
function upcomingDates(date=today()){return examDates().filter(r=>r.date>=date).sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title));}
function countdownCard(){
 const next=upcomingDates().slice(0,3);
 return '<section class="card"><div class="head"><div><h2>Exam countdown</h2><p>Personal exam dates</p></div><button class="btn small" data-page="calendar">Manage dates ↗</button></div>'+
 (next.length?next.map(r=>{const remaining=dayDifference(today(),r.date);return '<div class="countdown-row"><div><strong>'+esc(r.title)+'</strong><small>'+esc(examLabel(r.exam))+' · '+esc(fdate(r.date))+' · '+esc(r.status)+'</small></div><b>'+ (remaining===0?'Today':remaining+'d')+'</b></div>';}).join(''):'<p class="subtle">No upcoming dates added. Add your actual or tentative exam date.</p><button class="btn" data-prep="add-date">＋ Add exam date</button>')+'</section>';
}
function examDatesSection(){
 const todayDate=today(),all=examDates().slice().sort((a,b)=>a.date.localeCompare(b.date)),up=all.filter(r=>r.date>=todayDate),past=all.filter(r=>r.date<todayDate).reverse();
 const row=r=>'<div class="countdown-row"><div><strong>'+esc(r.title)+'</strong><small>'+esc(examLabel(r.exam))+' · '+esc(fdate(r.date))+' · '+esc(r.status)+'</small></div><div class="prep-actions">'+chip(r.date<todayDate?'Past':r.date===todayDate?'Today':dayDifference(todayDate,r.date)+' days',r.status==='Tentative'?'warn':'gray')+(r.source?'<a class="btn small" target="_blank" rel="noopener noreferrer" href="'+esc(safeResourceUrl(r.source))+'">Source ↗</a>':'')+'<button data-prep="edit-date" data-id="'+esc(r.id)+'" class="btn small">Edit</button><button data-prep="delete-date" data-id="'+esc(r.id)+'" class="btn danger small">Delete</button></div></div>';
 return '<section class="card prep-section"><div class="head"><div><h2>My exam dates</h2><p>Dates are entered by you. Confirm them with the recruiting authority.</p></div><button class="btn primary" data-prep="add-date">＋ Add exam date</button></div>'+
 (all.length?up.map(row).join('')+(past.length?'<details><summary>Past exams ('+past.length+')</summary>'+past.map(row).join('')+'</details>':''):'<p class="subtle">No dates added yet. Your provisional recruitment calendar is unchanged.</p>')+'</section>';
}
function prepDialog(kind,record=null){
 const isDate=kind==='date',old=record||{}, choices=preparationExams([old.exam]);
 const fields=isDate?'<label class="field full">Exam / event name<input name="title" required maxlength="120" value="'+esc(old.title||'')+'" placeholder="e.g. SSC CGL Tier-II"></label><label class="field">Exam date<input type="date" name="date" required value="'+esc(old.date||today())+'"></label><label class="field">Date status<select name="status"><option '+(old.status!=='Confirmed'?'selected':'')+'>Tentative</option><option '+(old.status==='Confirmed'?'selected':'')+'>Confirmed</option></select></label><label class="field full">Official source URL (optional)<input type="url" name="source" maxlength="2048" value="'+esc(old.source||'')+'"></label>':
 '<label class="field">Subject<input name="subject" required maxlength="120" list="prepSubjects" value="'+esc(old.subject||'')+'"><datalist id="prepSubjects"></datalist></label><label class="field full">Topic (optional)<input name="topic" maxlength="200" value="'+esc(old.topic||'')+'"></label><label class="field full">Question / error<textarea name="question" rows="3" required maxlength="4000">'+esc(old.question||'')+'</textarea></label><label class="field full">Correct answer / method<textarea name="answer" rows="3" required maxlength="4000">'+esc(old.answer||'')+'</textarea></label><label class="field full">Explanation / lesson (optional)<textarea name="explanation" rows="3" maxlength="4000">'+esc(old.explanation||'')+'</textarea></label><label class="field">Reason<select name="reason">'+MISTAKE_REASONS.map(s=>'<option '+(old.reason===s?'selected':'')+'>'+s+'</option>').join('')+'</select></label><label class="field">Mock / source (optional)<input name="source" maxlength="200" value="'+esc(old.source||'')+'"></label>';
 const dialog=$('prepDialog');if(!dialog||dialog.open)return;
 dialog.innerHTML='<form id="prepForm" data-kind="'+kind+'" data-id="'+esc(old.id||'')+'"><div class="dialog-head"><div><h2>'+(record?'Edit ':'Add ')+(isDate?'exam date':'mistake')+'</h2><p>'+(isDate?'The countdown uses your entered date.':'First review is scheduled for tomorrow.')+'</p></div><button class="iconbtn" data-prep="close-dialog" type="button" aria-label="Close">×</button></div><div class="formgrid"><label class="field">Exam<input name="exam" required maxlength="120" list="prepExams" value="'+esc(old.exam||choices[0]||'')+'"><datalist id="prepExams">'+choices.map(v=>'<option value="'+esc(v)+'"></option>').join('')+'</datalist></label>'+fields+'</div><p id="prepError" role="alert"></p><div class="form-actions"><button type="button" class="btn" data-prep="close-dialog">Cancel</button><button type="submit" class="btn primary">Save</button></div></form>';
 if(!isDate)prepSubjectOptions(dialog.querySelector('[name=exam]').value);
 dialog.showModal();
}
function prepSubjectOptions(exam){const list=$('prepSubjects');if(!list)return;const vals=studyCatalogSubjects(canonicalExam(exam)).filter(s=>!mockStudySubjects.includes(s));list.innerHTML=[...new Set([...vals,...subjects])].map(s=>'<option value="'+esc(s)+'"></option>').join('');}
function persistPreparation(){const ok=persist();render();return ok;}
document.addEventListener('change',e=>{if(e.target.form?.id==='prepForm'&&e.target.name==='exam')prepSubjectOptions(e.target.value);});
document.addEventListener('submit',e=>{
 if(e.target.id==='notebookFilters'){e.preventDefault();const data=new FormData(e.target);notebookFilter={exam:String(data.get('exam')),status:String(data.get('status')),q:String(data.get('q')).trim(),page:0};render();return;}
 if(e.target.id!=='prepForm')return;e.preventDefault();
 const form=e.target,d=new FormData(form),kind=form.dataset.kind,key=kind==='date'?'examDates':'mistakes',old=(state[key]||[]).find(r=>r.id===form.dataset.id);
 if(form.dataset.id&&!old){$('prepError').textContent='Record no longer exists.';return;}
 const val=k=>String(d.get(k)||'').trim(),base={id:old?.id||uid(),exam:canonicalExam(val('exam'))};
 const r=kind==='date'?{...base,title:val('title'),date:val('date'),status:val('status'),source:val('source')}:{...base,subject:val('subject'),topic:val('topic'),question:val('question'),answer:val('answer'),explanation:val('explanation'),source:val('source'),reason:val('reason'),created:old?.created||today(),reviewStep:old?.reviewStep??0,due:old?old.due:shift(today(),1),lastReviewed:old?.lastReviewed??null,reviewCount:old?.reviewCount??0};
 const records=[...(state[key]||[]).filter(x=>x.id!==r.id),r];
 try{validatePreparationData({...state,[key]:records});}catch(err){$('prepError').textContent=err.message;return;}
 state[key]=records;$('prepDialog').close();if(persistPreparation())toast(kind==='date'?'Exam date saved':'Mistake saved');
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-prep]');if(!b)return;const a=b.dataset.prep,id=b.dataset.id,m=mistakes().find(x=>x.id===id),date=examDates().find(x=>x.id===id);
 if(a==='add-mistake'||a==='edit-mistake'&&m)prepDialog('mistake',m);
 else if(a==='add-date'||a==='edit-date'&&date)prepDialog('date',date);
 else if(a==='close-dialog')$('prepDialog')?.close();
 else if(a==='due-mistakes'){notebookFilter={exam:'All',status:'Due',q:'',page:0};setPage('notebook');}
 else if(a==='notebook-prev'||a==='notebook-next'){notebookFilter.page=Math.max(0,notebookFilter.page+(a==='notebook-next'?1:-1));render();}
 else if(a==='reveal-mistake'&&m){expandedMistakes.has(id)?expandedMistakes.delete(id):expandedMistakes.add(id);render();}
 else if((a==='review-again'||a==='review-remembered')&&m&&expandedMistakes.has(id)){
  const reviewed=reviewMistake(m,a==='review-again'?'again':'remembered');if(reviewed===m)return;
  state.mistakes=mistakes().map(x=>x.id===id?reviewed:x);expandedMistakes.delete(id);if(persistPreparation())toast(reviewed.due?'Next review: '+fdate(reviewed.due):'Revision sequence complete');
 }else if(a==='delete-mistake'&&m&&confirm('Delete this mistake and its revision history?')){state.mistakes=mistakes().filter(x=>x.id!==id);expandedMistakes.delete(id);persistPreparation();}
 else if(a==='delete-date'&&date&&confirm('Remove this exam date?')){state.examDates=examDates().filter(x=>x.id!==id);persistPreparation();}
});
function studyHeatmap(year){
 const date=today(),end=year+'-12-31',start=year+'-01-01',first=shift(start,-((fromDate(start).getDay()+6)%7)),last=shift(end,6-((fromDate(end).getDay()+6)%7)),byDay=new Map();
 for(const r of state.study)if(r.date>=start&&r.date<=end&&r.date<=date&&validDay(r.date)&&num(r.hours)>0)byDay.set(r.date,(byDay.get(r.date)||0)+num(r.hours));
 const days=dayDifference(first,last)+1,cells=[],labels=[];
 for(let i=0;i<days;i++){const d=shift(first,i),inYear=d>=start&&d<=end,actual=byDay.get(d)||0,level=actual<=0?0:actual<state.settings.target*.25?1:actual<state.settings.target*.5?2:actual<state.settings.target?3:4;
 if(inYear&&d.endsWith('-01'))labels.push({col:Math.floor(i/7)+1,label:fromDate(d).toLocaleDateString('en-IN',{month:'short'})});
 cells.push({d,actual,level,blank:!inYear||d>date});}
 return {cells,labels,weeks:days/7,active:byDay.size,total:sum([...byDay.values()],v=>v)};
}
function heatmapCard(){
 const current=fromDate(today()).getFullYear(),years=[...new Set([current,...state.study.filter(r=>validDay(r.date)&&r.date<=today()).map(r=>Number(r.date.slice(0,4)))])].sort((a,b)=>b-a);if(!years.includes(heatYear))heatYear=current;
 const h=studyHeatmap(heatYear);
 return '<section class="card prep-section"><div class="head"><div><h2>Study consistency</h2><p>'+h.active+' active days · '+duration(h.total)+' studied in '+heatYear+'</p></div><label class="heat-year">Year <select id="heatYear">'+years.map(y=>'<option '+(y===heatYear?'selected':'')+'>'+y+'</option>').join('')+'</select></label></div><div class="heat-scroll"><div class="heat-main" style="--weeks:'+h.weeks+'"><div class="heat-months">'+h.labels.map(m=>'<span style="grid-column:'+m.col+'">'+m.label+'</span>').join('')+'</div><div class="heat-body"><div class="heat-days"><span>Mon</span><span>Wed</span><span>Fri</span></div><div class="heat-grid" aria-label="Daily study hours">'+h.cells.map(c=>'<span class="heat-cell '+(c.blank?'heat-blank':'heat-'+c.level)+'" '+(c.blank?'aria-hidden="true"':'title="'+esc(fdate(c.d)+': '+duration(c.actual))+'" aria-label="'+esc(fdate(c.d)+': '+duration(c.actual))+'"')+'></span>').join('')+'</div></div></div></div><div class="heat-legend"><span>Less</span>'+[0,1,2,3,4].map(i=>'<i class="heat-cell heat-'+i+'"></i>').join('')+'<span>Daily target reached</span></div></section>';
}
function weekMetrics(start,end,exam='All',stage='All'){
 const matches=r=>r.date>=start&&r.date<=end&&validDay(r.date)&&(exam==='All'||examMatches(r.exam,exam));
 const study=state.study.filter(matches),m=stats(state.mocks.filter(r=>r.type==='Full mock'&&matches(r)&&(stage==='All'||(r.stage||'Unknown stage')===stage)));
 return {hours:sum(study,r=>Math.max(0,num(r.hours))),active:new Set(study.filter(r=>num(r.hours)>0).map(r=>r.date)).size,count:m.count,score:m.avg,accuracy:m.acc};
}
function weeklyReport(date=today()){return {current:weekMetrics(shift(date,-6),date),previous:weekMetrics(shift(date,-13),shift(date,-7)),start:shift(date,-6),previousStart:shift(date,-13),previousEnd:shift(date,-7),end:date};}
function weeklyReportCard(){
 const w=weeklyReport(),a=w.current,b=w.previous;
 const rows=[['Study duration',duration(a.hours),duration(b.hours),a.hours-b.hours,'time'],['Active study days',a.active,b.active,a.active-b.active,'count'],['Valid full mocks',a.count,b.count,a.count-b.count,'count'],['Average score',pct(a.score),pct(b.score),a.score==null||b.score==null?null:(a.score-b.score)*100,'pp'],['Weighted accuracy',pct(a.accuracy),pct(b.accuracy),a.accuracy==null||b.accuracy==null?null:(a.accuracy-b.accuracy)*100,'pp']];
 const change=(value,type)=>value===null?'—':(value>0?'+':value<0?'−':'')+(type==='time'?duration(Math.abs(value)):type==='pp'?round(Math.abs(value),1)+' pp':Math.abs(value));
 return '<section class="card prep-section"><div class="head"><div><h2>Weekly performance report</h2><p>'+esc(fdate(w.start)+' – '+fdate(w.end))+' vs '+esc(fdate(w.previousStart)+' – '+fdate(w.previousEnd))+'</p></div></div>'+table(['Metric','Last 7 days','Previous 7 days','Change'],rows.map(r=>row([esc(r[0]),esc(r[1]),esc(r[2]),'<span class="weekly-change '+(r[3]>0?'positive':r[3]<0?'negative':'')+'">'+esc(change(r[3],r[4]))+'</span>'])))+'<p class="subtle prep-note">Today may be incomplete. Full mock percentages are normalized by each test’s maximum marks; differences may reflect exam mix or difficulty.</p></section>';
}
function readinessModel(exam,stage,date=today()){
 const days=state.settings.window,start=shift(date,1-days),m=stats(state.mocks.filter(r=>r.type==='Full mock'&&r.date>=start&&r.date<=date&&validDay(r.date)&&examMatches(r.exam,exam)&&(r.stage||'Unknown stage')===stage));
 const allocated=state.study.filter(r=>r.date>=start&&r.date<=date&&validDay(r.date)&&num(r.hours)>0&&examMatches(r.exam||'',exam));
 const studyDays=new Set(allocated.map(r=>r.date)).size;
 const family=exam.startsWith('RRB')?'RRB':exam==='SSC CGL'?'SSC CGL':null;
 const topics=state.topics.filter(t=>t.family==='Shared'||t.family===family),done=topics.filter(t=>t.status==='Done').length;
 const ratio=(v,target)=>v==null||!(target>0)?null:Math.max(0,Math.min(1,v/target));
 const components=[{label:'Mock score vs target',value:ratio(m.avg,state.settings.score),weight:45,detail:pct(m.avg)+' / '+pct(state.settings.score)},{label:'Accuracy vs target',value:ratio(m.acc,state.settings.accuracy),weight:25,detail:accuracyLabel(m)+' / '+pct(state.settings.accuracy)},{label:'Exam study consistency',value:studyDays/days,weight:15,detail:studyDays+' / '+days+' days'},{label:'Tracked syllabus coverage',value:topics.length?done/topics.length:null,weight:15,detail:done+' / '+topics.length+' topics'}];
 const sufficient=m.count>=2&&components.every(c=>c.value!=null);
 return {count:m.count,components,score:sufficient?Math.round(sum(components,c=>c.value*c.weight)):null,days,family};
}
function readinessCard(){
 const choices=preparationExams();if(!choices.length)return '<section class="card"><h2>Exam readiness index</h2><p>Select a preferred exam to begin.</p><button class="btn" data-page="profile">Manage exams</button></section>';
 if(!choices.includes(readinessExam))readinessExam=choices[0];
 const rows=sorted(state.mocks.filter(r=>r.type==='Full mock'&&examMatches(r.exam,readinessExam)&&scoring(r))),stages=[...new Set(rows.map(r=>r.stage||'Unknown stage'))];
 if(!stages.includes(readinessStage))readinessStage=stages[0]||'Unknown stage';
 const m=readinessModel(readinessExam,readinessStage);
 return '<section class="card"><div class="head"><div><h2>Exam readiness index</h2><p>Personal benchmark · '+m.days+'-day window</p></div></div><div class="readiness-filters"><label class="field">Exam<select id="readinessExam">'+prepOptions(choices,readinessExam)+'</select></label><label class="field">Stage<select id="readinessStage">'+(stages.length?stages:[readinessStage]).map(s=>'<option '+(s===readinessStage?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label></div><div class="readiness-value">'+(m.score==null?'<strong>—</strong><span>Insufficient baseline</span>':'<strong>'+m.score+'<small>/100</small></strong><span>'+esc(m.score>=85?'Strong target attainment':m.score>=65?'Progressing':'Needs attention')+'</span>')+'</div><div class="readiness-components">'+m.components.map(c=>'<div><div class="readiness-label"><span>'+esc(c.label)+' ('+c.weight+'%)</span><small>'+esc(c.detail)+'</small></div><div class="track"><i style="width:'+Math.round((c.value??0)*100)+'%"></i></div></div>').join('')+'</div><p class="subtle prep-note">'+m.count+' valid full mock(s). At least 2 with usable accuracy and tracked syllabus data are required. Study consistency counts exam-tagged days; '+(m.family?'shared and '+m.family+' tracker topics':'shared tracker topics only')+' are used. Not a selection probability or official cutoff.</p></section>';
}
function revisionSummary(){const due=mistakes().filter(m=>revisionStatus(m)==='Due').length,upcoming=mistakes().filter(m=>revisionStatus(m)==='Scheduled').length;return '<section class="card"><div class="head"><div><h2>Spaced revision</h2><p>1, 3, 7, 14 and 30-day review intervals</p></div><button class="btn small" data-page="notebook">Notebook ↗</button></div><div class="revision-summary"><div><strong>'+due+'</strong><small>Due today or overdue</small></div><div><strong>'+upcoming+'</strong><small>Scheduled</small></div></div><button class="btn '+(due?'primary':'')+'" data-prep="due-mistakes">Review due mistakes</button></section>';}
function preparationOverview(){return '<div class="grid split prep-section">'+countdownCard()+readinessCard()+'</div>'+heatmapCard()+'<div class="grid split prep-section">'+revisionSummary()+weeklyReportCard()+'</div>';}
document.addEventListener('change',e=>{
 if(e.target.id==='heatYear'){heatYear=Number(e.target.value);render();}
 if(e.target.id==='readinessExam'){readinessExam=e.target.value;readinessStage='';render();}
 if(e.target.id==='readinessStage'){readinessStage=e.target.value;render();}
});
function appearanceCard(){const theme=window.XamShell?.themePreference?.()||'system';return '<section class="card"><h2>Appearance &amp; app</h2><label class="field">Theme<select id="appearanceTheme">'+[['system','System default'],['light','Light'],['dark','Dark']].map(([k,label])=>'<option value="'+k+'" '+(theme===k?'selected':'')+'>'+label+'</option>').join('')+'</select></label><p class="subtle">Theme preference stays on this device.</p><button type="button" id="installApp" class="btn primary" '+(window.XamShell?.isInstalled?.()?'disabled':'')+'>'+(window.XamShell?.isInstalled?.()?'App installed':'Install XamPilot')+'</button><p class="subtle prep-note">Install from a supported browser. An internet connection is required to access and sync your private workspace.</p></section>';}
document.addEventListener('change',e=>{if(e.target.id==='appearanceTheme')window.XamShell?.setTheme(e.target.value);});
document.addEventListener('click',e=>{if(e.target.closest('#installApp'))void window.XamShell?.install();});
window.addEventListener('xampilot-themechange',()=>{if($('trend'))requestAnimationFrame(drawTrend);});

function render(){view=pages.some(x=>x[0]===view)?view:'overview';const nav=$('nav');if(nav.dataset.renderedView!==view){nav.innerHTML=pages.filter(p=>!['profile','cbat'].includes(p[0])).map((p,i)=>`${i===0?'<div class="nav-label">Workspace</div>':p[0]==='calendar'?'<div class="nav-label">Recruitment</div>':p[0]==='settings'?'<div class="nav-label">Settings</div>':''}<button class="nav-btn ${view===p[0]?'active':''}" data-page="${p[0]}" ${view===p[0]?'aria-current="page"':''}><span class="nav-icon" aria-hidden="true">${p[1]}</span>${p[2]}</button>`).join('');nav.dataset.renderedView=view;}$('pageTitle').textContent=pages.find(x=>x[0]===view)[2];updateHeaderClock();const content=$('content');const changed=content.dataset.view!==view;content.dataset.view=view;content.classList.toggle('page-enter',changed);content.innerHTML=({overview,study:studyPage,mocks:()=>mockPage(),analytics:analyticsPage,intelligence:intelligencePage,compare:comparisonPage,profile:profilePage,syllabus:syllabusPage,notebook:notebookPage,cbat:cbatPage,resources:resourcePage,calendar:calendarPage,settings:settingsPage}[view])();identityHeader();if($('trend'))requestAnimationFrame(drawTrend);if(view==='compare')void loadComparison();if(RESOURCES_ENABLED&&view==='resources')void loadResources();maybeAutoRoutine();}
const field=(key,label,type='text',opts={})=>({key,label,type,...opts}), choice=(key,label,options)=>field(key,label,'select',{options});
const schemas={study:[field('date','Study date','date'),choice('subject','Subject',subjects),field('hours','Study hours','number',{min:0.01,max:24,step:.01}),field('notes','Notes','textarea',{optional:true})],mocks:[field('date','Test date','date'),choice('exam','Exam',exams),field('name','Test name'),choice('stage','Stage',['CBT-1','CBT-2','CBT','Tier-I','Tier-II','Unknown']),choice('type','Type',['Full mock','Sectional','PYQ','Actual exam']),field('total','Total questions','number',{min:1,step:1}),field('attempted','Attempted','number',{min:0,step:1}),field('correct','Correct','number',{min:0,step:1,optional:true}),field('wrong','Wrong','number',{min:0,step:1,optional:true}),field('marks','Marks per correct answer','number',{min:.01,step:'any'}),field('penalty','Deduction per wrong answer','number',{min:0,step:'any'}),field('minutes','Time taken (HH:MM:SS)','duration',{optional:true}),field('expected','Expected time (HH:MM:SS)','duration',{optional:true}),field('notes','Mistakes / action','textarea',{optional:true})],sections:[field('date','Test date','date'),choice('exam','Exam',exams),field('name','Test name'),choice('subject','Subject',subjects),field('total','Total questions','number',{min:1,step:1}),field('attempted','Attempted','number',{min:0,step:1}),field('correct','Correct','number',{min:0,step:1}),field('wrong','Wrong','number',{min:0,step:1}),field('marks','Marks per correct answer','number',{min:.01,step:'any'}),field('penalty','Deduction per wrong answer','number',{min:0,step:'any'}),field('minutes','Time taken (HH:MM:SS)','duration',{optional:true})],cbat:[field('date','Practice date','date'),choice('exam','Exam',['RRB Station Master','RRB Section Controller']),field('name','Session name'),choice('type','Type',['Practice','Actual']),field('count','Required battery count','number',{min:1,max:5,step:1}),...Array.from({length:5},(_,i)=>field('score'+i,`Battery ${i+1} T-score`,'number',{min:0,step:'any',optional:true})),field('notes','Weak battery / notes','textarea',{optional:true})],topics:[choice('family','Pathway',['Shared','RRB','SSC CGL']),choice('subject','Subject',subjects),field('name','Topic'),choice('status','Status',['Not started','In progress','Revision due','Done']),field('pyqs','PYQs solved','number',{min:0,step:1}),field('next','Next revision','date',{optional:true})]};
function dedupePatterns(rows){const byKey=new Map();for(const p of rows){const exam=canonicalExam(p.exam),key=exam+'\u0000'+p.stage,prev=byKey.get(key);if(!prev||p.status==='confirmed'&&prev.status!=='confirmed'||p.exam===exam&&prev._alias&&!(prev.status==='confirmed'&&p.status!=='confirmed'))byKey.set(key,{...p,exam,_alias:p.exam!==exam});}return [...byKey.values()];}
let patternCatalog=dedupePatterns(Array.isArray(window.XAMPILOT_PATTERN_FALLBACK)?window.XAMPILOT_PATTERN_FALLBACK:[]),patternCatalogOrigin='built-in';
function usablePattern(p){return p&&Number.isInteger(Number(p.total))&&Number(p.total)>0&&Number(p.marks)>0&&p.penalty_numerator!=null&&Number(p.penalty_numerator)>=0&&Number(p.penalty_denominator)>0&&(Number(p.duration)>0||((p.sectionPreset||p.personal)&&p.duration==null));}
function setExamPatterns(rows){if(!Array.isArray(rows)||!rows.length)return;const valid=dedupePatterns(rows.filter(p=>p&&typeof p.id==='string'&&typeof p.exam==='string'&&typeof p.stage==='string'&&(p.status==='pending'||usablePattern(p))));if(!valid.length)return;const key=p=>p.exam+'\u0000'+p.stage,local=new Map(dedupePatterns(window.XAMPILOT_PATTERN_FALLBACK||[]).map(p=>[key(p),p]));const merged=valid.map(p=>({...local.get(key(p)),...p,sections:p.sections??local.get(key(p))?.sections??{},db:true}));const found=new Set(merged.map(key));patternCatalog=[...merged,...[...local.values()].filter(p=>!found.has(key(p)))];patternCatalogOrigin='database';}
function patternsFor(exam){return (editing?.smart&&editing.patterns?editing.patterns:patternCatalog).filter(p=>examMatches(p.exam,exam));}
function allStages(){return [...new Set(['CBT-1','CBT-2','CBT','Tier-I','Tier-II','Unknown',...patternCatalog.map(p=>p.stage),...state.mocks.map(r=>r.stage).filter(Boolean),...state.sections.map(r=>r.stage).filter(Boolean)])]}
const sectionSubjects=[...subjects,'Computer Awareness','Environment & Pollution','General Studies','CSAT','Data Interpretation','Statistics','Finance & Economics','Banking Awareness','Professional Knowledge','Physics','Chemistry','Biology','Electrical Engineering','Electronics Engineering','Civil Engineering','Mechanical Engineering','Computer Science','Hindi','Bengali','Law','Teaching Aptitude','Basic Science & Engineering','Other'];
function patternKey(exam,stage,type,subject=''){return JSON.stringify([canonicalExam(exam),stage,type,subject]);}
function findPersonalPattern(exam,stage,type,subject=''){return cleanPersonalPatterns(state.profile?.personalPatterns).find(p=>patternKey(p.exam,p.stage,p.type,p.subject)===patternKey(exam,stage,type,subject));}
function resolvedPattern(exam,stage,type,subject='',base=patternsFor(exam).find(p=>p.stage===stage)){const custom=findPersonalPattern(exam,stage,type,subject);if(custom)return {id:null,exam,stage,total:custom.total,marks:custom.marks,penalty_numerator:custom.penalty,penalty_denominator:1,duration:custom.expected,source:'Your saved pattern',status:'personal',personal:true};if(type==='Sectional'&&!subject)return null;if(subject){const sec=base?.sections?.[subject];if(usablePattern(base)&&sec&&Number.isInteger(sec.total)&&sec.total>0)return {...base,total:sec.total,duration:sec.duration??null,sectionPreset:true};return null;}return base;}
function rememberPersonalPattern(row,subject=''){let p=normalProfile(state.profile),key=patternKey(row.exam,row.stage,row.type,subject);p.personalPatterns=p.personalPatterns.filter(x=>patternKey(x.exam,x.stage,x.type,x.subject)!==key);p.personalPatterns.push({exam:row.exam,stage:row.stage,type:row.type,subject,total:row.total,marks:row.marks,penalty:row.penalty,expected:row.expected});state.profile=normalProfile(p);}
function inferScore(total,attempted,raw,marks,penalty){
 if([total,attempted,raw,marks,penalty].some(v=>v==null||String(v).trim()===''))return {error:'Enter attempts and raw score.'};
 [total,attempted,raw,marks,penalty]=[total,attempted,raw,marks,penalty].map(Number);
 if(![total,attempted,raw,marks,penalty].every(Number.isFinite)||!Number.isSafeInteger(total)||!Number.isSafeInteger(attempted)||total<1||attempted<0||attempted>total||marks<=0||penalty<0)return {error:'Enter valid marking rules and attempts between zero and total questions.'};
 const correct=Math.round((raw+attempted*penalty)/(marks+penalty))||0,wrong=attempted-correct;
 if(correct<0||wrong<0)return {error:'The score is outside the possible range for these attempts.'};
 const result=scoring({total,attempted,correct,wrong,marks,penalty,entryMode:'automatic',enteredScore:raw});
 if(!result)return {error:'Score is outside the possible range for these attempts.'};
 return {...result,penalty,enteredScore:raw};
}
function smartMockField(key,label,type='text',value='',extra=''){return `<label class="field">${esc(label)}<input name="${esc(key)}" type="${esc(type)}" value="${esc(value)}" ${extra}></label>`;}
function mockOptions(arr,value,exam=false){return arr.map(x=>`<option value="${esc(x)}" ${x===value?'selected':''}>${esc(exam?examLabel(x):x||'Select subject')}</option>`).join('')}
function mockSectionOptions(exam,stage,previous=''){
 const ps=patternsFor(exam),base=ps.find(p=>p.stage===stage);
 const saved=cleanPersonalPatterns(state.profile?.personalPatterns).filter(p=>examMatches(p.exam,exam)&&p.stage===stage&&p.type==='Sectional').map(p=>p.subject);
 const syllabus=studySyllabus(exam).groups.flatMap(g=>g.items);
 const preset=Object.keys(base?.sections||{});
 return ['',...new Set([...preset,...saved,...(syllabus.length?syllabus:sectionSubjects), 'Other',...(previous?[previous]:[])])];
}
function openSmartMock(old=null,k='mocks',studyDraft=null){
 const section=k==='sections'||(studyDraft?.type??old?.type)==='Sectional',options=preferredOptions(old||studyDraft);if(!options.length){setPage('profile');toast('Select and save your preferred exams first.');return;}
 editing={k,id:old?.id||null,smart:true,origin:patternCatalogOrigin,patterns:patternCatalog.slice(),studyDraft,studyId:old?.studyId||studyDraft?.id||null,linked:!!(studyDraft||old?.studyId)};
 let exam=canonicalExam(old?.exam||studyDraft?.exam||options[0]),ps=patternsFor(exam),stage=old?(old.stage||'Unknown'):(ps[0]?.stage||'Objective test');
 $('formTitle').textContent=(old?'Edit ':'Add ')+'mock test';
 $('formHint').textContent='Enter attempts and raw score (decimals and negative marks accepted).'+(editing.linked?' Study duration and results are saved together.':'');
 $('fields').innerHTML=`${studyDraft?'<button type="button" class="btn small" id="backToStudy">← Back to study subjects</button>':''}<div class="formgrid">
 ${smartMockField('date','Test date','date',old?.date||studyDraft?.date||today(),'required')}
 <label class="field">Exam<select name="exam" required>${mockOptions(options,exam,true)}</select></label>
 ${smartMockField('name','Mock name','text',old?.name||'','required placeholder="e.g. Mock 01"')}
 <label class="field">Stage / paper<select name="stage" required>${mockOptions([...new Set([...ps.map(p=>p.stage),stage])],stage)}</select></label>
 <label class="field">Test type<select name="type">${mockOptions([...new Set(['Full mock','Sectional','PYQ','Actual exam',...(old?.type&&!section?[old.type]:[])])],section?'Sectional':old?.type||studyDraft?.type||'Full mock')}</select></label>
 <label id="mockSubjectField" class="field" ${section?'':'hidden'}>Subject<select name="subject" ${section?'required':'disabled'}>${mockOptions(mockSectionOptions(exam,stage,old?.subject),old?.subject||'')}</select></label>
 <div class="field mock-pattern-summary" id="mockPatternSummary"></div>
 <label class="field full mock-custom-toggle"><span><input type="checkbox" name="custom"> Use a custom test pattern</span></label>
 </div><div id="customMockFields" class="formgrid" hidden>
 ${smartMockField('total','Total questions','number',old?.total??'','min="1" step="1"')}
 ${smartMockField('marks','Marks per correct','number',old?.marks??(old&&scoring(old)?scoring(old).marks:''),'min="0.01" step="any"')}
 ${smartMockField('penalty','Deduction per wrong','number',old?.penalty??(old&&scoring(old)?examRule(old.exam).penalty:''),'min="0" step="any"')}
 ${durationField('expected','Expected time (optional)',old?.expected,60)}
 <label class="field full mock-custom-toggle"><span><input type="checkbox" name="remember" checked> Remember these rules for this exam, stage and test type</span></label>
 </div><div class="formgrid mock-score-inputs">
 ${smartMockField('attempted','Total attempts','number',old?.attempted??'','min="0" step="1" required')}
 ${smartMockField('enteredScore','Raw score','number',old?.enteredScore??(old&&scoring(old)?String(scoring(old).net):''),'step="any" required')}
 </div><div id="scorePreview" class="score-preview" aria-live="polite"></div>
 ${editing.linked?`<div class="formgrid mock-score-inputs">${durationField('minutes','Actual time taken',old?.minutes??studyDraft?.minutes,60,true)}<label class="field full">Mistakes / action<textarea name="notes">${esc(old?.notes??studyDraft?.notes??'')}</textarea></label></div>`:`<details class="mock-optional"><summary>Optional test details</summary><div class="formgrid">${durationField('minutes','Actual time taken',old?.minutes,60)}<label class="field full">Mistakes / action<textarea name="notes">${esc(old?.notes||'')}</textarea></label></div></details>`}`;
 const f=$('form').elements,p=selectedPattern();
 if(old){const same=usablePattern(p)&&Number(old.total)===Number(p.total)&&Number(old.marks)===Number(p.marks)&&Math.abs(Number(old.penalty)-Number(p.penalty_numerator)/Number(p.penalty_denominator))<1e-10&&(old.expected==null&&p.duration==null||Number(old.expected)===Number(p.duration));f.custom.checked=!same||(f.type.value==='PYQ'&&!p?.personal);}
 if(studyDraft)$('backToStudy').onclick=()=>{const current=$('form').elements,minutes=parseDuration(current.minutes.value,60);openStudyForm(studyDraft.id?state.study.find(r=>r.id===studyDraft.id):null,{exam:current.exam.value,date:current.date.value,hours:Number.isFinite(minutes)&&minutes>0?minutes/60:studyDraft.minutes!=null?studyDraft.minutes/60:1,notes:current.notes.value,subject:''});};
 $('formError').textContent='';if(!$('dialog').open)$('dialog').showModal();syncMockPattern(!old);updateSmartPreview();
}
function selectedPattern(){const f=$('form').elements;return resolvedPattern(f.exam.value,f.stage.value,f.type.value,f.type.value==='Sectional'?f.subject?.value||'':'')}
function syncMockSubject(){const f=$('form').elements,on=f.type.value==='Sectional';$('mockSubjectField').hidden=!on;f.subject.disabled=!on;f.subject.required=on;}
function syncMockPattern(reset=false){
 syncMockSubject();const f=$('form').elements;
 if(f.type.value==='Sectional'&&!f.subject.value){f.custom.checked=false;f.custom.disabled=true;$('customMockFields').hidden=true;for(const key of ['total','marks','penalty','expected']){f[key].disabled=true;f[key].required=false;}$('mockPatternSummary').innerHTML='<span class="mock-pattern-label">Choose a subject</span><strong>Sectional test pattern</strong>';return;}
 const p=selectedPattern(),partial=f.type.value==='PYQ'&&!p?.personal,forced=!usablePattern(p)||partial;
 if(forced)f.custom.checked=true;
 f.custom.disabled=forced;
 let custom=f.custom.checked;
 const box=$('customMockFields');box.hidden=!custom;
 for(const key of ['total','marks','penalty','expected']){f[key].disabled=!custom;f[key].required=custom&&key!=='expected';}
 if(reset){const parent=patternsFor(f.exam.value).find(v=>v.stage===f.stage.value);const rule=usablePattern(p)?p:usablePattern(parent)?parent:null;f.total.value=usablePattern(p)&&!partial?p.total:'';f.marks.value=rule?.marks??'';f.penalty.value=rule?Number(rule.penalty_numerator)/Number(rule.penalty_denominator):'';f.expected.value=usablePattern(p)&&!partial?durationValue(p.duration,60):'';}
 const fmt=usablePattern(p)?`${p.total} questions · ${Number(p.total)*Number(p.marks)} marks · ${p.duration==null?'No fixed section time':duration(p.duration,60)} · +${p.marks} / −${p.penalty_denominator===3&&p.penalty_numerator===1?'1/3':Number(p.penalty_numerator)/Number(p.penalty_denominator)}`:'Pattern not confirmed';
 let source=custom?(forced&&!usablePattern(p)?'Enter this test’s actual pattern.':'Custom pattern'):(p.personal?'Your saved pattern':p.status==='confirmed'?'Confirmed pattern':`Prior-cycle · ${p.source}`);
 if(!p?.db&&!p?.personal&&!custom)source+=' · built-in reference';
 $('mockPatternSummary').innerHTML=`<span class="mock-pattern-label">${esc(source)}</span><strong>${esc(custom?'Custom scoring':fmt)}</strong>${!custom&&p.note?`<small>${esc(p.note)}</small>`:custom&&selectedPattern()?.note?`<small>${esc(selectedPattern().note)}</small>`:custom?`<small>Use uniform marks and deductions; for mixed-weight papers, log individual sections.</small>`:''}`;
}
function smartRules(){
 const f=$('form').elements,p=selectedPattern();
 if(f.custom.checked){return {total:f.total.value,marks:f.marks.value,penalty:f.penalty.value,expected:parseDuration(f.expected.value,60,editing.id?state[editing.k].find(v=>v.id===editing.id)?.expected:null),patternId:null,patternSource:'Custom'};}
 if(!usablePattern(p))return null;
 return {total:Number(p.total),marks:Number(p.marks),penalty:Number(p.penalty_numerator)/Number(p.penalty_denominator),expected:p.duration==null?null:Number(p.duration),patternId:p.id,patternSource:p.source};
}
function updateSmartPreview(){
 if(!editing?.smart)return;
 const f=$('form').elements,r=smartRules(),preview=$('scorePreview');
 if(f.type.value==='Sectional'&&!f.subject.value){preview.textContent='Select a subject to calculate this sectional mock.';$('form').querySelector('button[type=submit]').disabled=true;return;}
 if(!r){preview.textContent='Choose the test pattern.';$('form').querySelector('button[type=submit]').disabled=true;return;}
 f.attempted.max=Number(r.total)>0?r.total:'';
 const x=inferScore(r.total,f.attempted.value,f.enteredScore.value,r.marks,r.penalty);
 preview.innerHTML=x.error?`<p>${esc(x.error)}</p>`:`<strong>Automatically calculated</strong><div class="score-grid">${[['Correct',x.estimated?'≈ '+x.correct:x.correct],['Wrong',x.estimated?'≈ '+x.wrong:x.wrong],['Skipped',x.skipped],['Net / max',scoreLabel(x.net,x.rawEntered)+' / '+x.max],['Score',pct(x.pct)],['Accuracy',accuracyLabel(x)],['Coverage',pct(x.coverage)],['Expected time',duration(r.expected,60)]].map(([k,v])=>`<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div>${x.estimated?'<p class="subtle">≈ Estimated counts and accuracy from your entered score. Raw score is kept unchanged.</p>':''}`;
 $('form').querySelector('button[type=submit]').disabled=!!x.error;
}
function linkedMockForStudy(id){
 for(const kind of ['mocks','sections']){const record=state[kind].find(r=>r.studyId===id);if(record)return {kind,record};}
 return null;
}
function syncLinkedStudy(row,studyId){
 const id=studyId||uid(),i=state.study.findIndex(r=>r.id===id);
 const subject=row.type==='Sectional'?'Sectional Mock Test — '+row.subject:row.type==='Full mock'?'Full Mock Test':row.type==='PYQ'?'PYQ Test':'Actual Exam';
 const session={id,exam:row.exam,date:row.date,subject,hours:row.minutes/60,notes:row.notes};
 if(i>=0)state.study[i]={...state.study[i],...session};else state.study.push(session);
 return id;
}
function deleteRecord(k,id){
 if(!schemas[k])return;
 const r=state[k]?.find(v=>v.id===id);if(!r)return;
 if(k==='study'){const link=linkedMockForStudy(id);if(link)state[link.kind]=state[link.kind].filter(v=>v.id!==link.record.id);}
 else if(['mocks','sections'].includes(k)&&r.studyId)state.study=state.study.filter(v=>v.id!==r.studyId);
 state[k]=state[k].filter(v=>v.id!==id);
}
function submitSmartMock(e){
 if(!editing?.smart)return;
 const f=e.target.elements,r=smartRules(),x=r?inferScore(r.total,f.attempted.value,f.enteredScore.value,r.marks,r.penalty):{error:'Choose a valid pattern.'};
 if(x.error){$('formError').textContent=x.error;return;}
 if(f.type.value==='Sectional'&&!f.subject.value){$('formError').textContent='Choose the subject for this sectional mock.';return;}
 if(!preferredOptions(editing.id?state[editing.k].find(x=>x.id===editing.id):editing.studyDraft).includes(f.exam.value)){ $('formError').textContent='Choose an exam in your saved profile.';return;}
 if(!f.name.value.trim()||!dateOK(f.date.value)){ $('formError').textContent='Enter the mock name and test date.';return;}
 const priorTime=editing.id?state[editing.k].find(v=>v.id===editing.id):null,actual=parseDuration(f.minutes.value,60,priorTime?.minutes);
 if(r.expected!==null&&(!Number.isFinite(r.expected)||r.expected<=0)||actual!==null&&(!Number.isFinite(actual)||actual<0)){ $('formError').textContent='Enter valid durations as HH:MM:SS (expected time must be positive).';return;}
 if(editing.linked&&(actual==null||actual<1/60||actual>1440)){ $('formError').textContent='Enter actual duration between 00:00:01 and 24:00:00 to record study time.';return;}
 if(editing.id&&!state[editing.k].some(v=>v.id===editing.id)){ $('formError').textContent='This mock no longer exists.';return;}
 if(editing.studyDraft?.id&&!state.study.some(v=>v.id===editing.studyDraft.id)){ $('formError').textContent='This study session no longer exists.';return;}
 const row={id:editing.id||uid(),date:f.date.value,exam:f.exam.value,name:f.name.value.trim(),stage:f.stage.value,type:f.type.value,total:x.total,attempted:x.attempted,correct:x.correct,wrong:x.wrong,marks:x.marks,penalty:x.penalty,expected:r.expected,minutes:actual,notes:f.notes.value.trim(),enteredScore:x.enteredScore,countsEstimated:x.estimated,patternId:r.patternId,patternSource:r.patternSource,entryMode:'automatic'};
 row.subject=f.type.value==='Sectional'?f.subject.value:null;if(editing.linked)row.studyId=syncLinkedStudy(row,editing.studyId);const records=state[editing.k];if(editing.id){let i=records.findIndex(v=>v.id===editing.id);if(i<0)return;let prior=records[i];if(editing.k==='sections'&&prior.type&&prior.type!=='Sectional'&&prior.originalTestType==null)row.originalTestType=prior.type;if(editing.k==='sections'&&row.type!=='Sectional'){if(state.mocks.some(v=>v.id===row.id))row.id=uid();state.mocks.push({...prior,...row});records.splice(i,1);}else records[i]={...prior,...row};}else state.mocks.push(row);
 if(f.custom.checked&&f.remember.checked)rememberPersonalPattern(row,row.subject||'');persist();$('dialog').close();render();toast(editing.linked?'Study session and mock saved':'Mock saved');editing=null;
}

// Study syllabus is independent of scoring sections: a topic can be studied without
// being a separately scored paper. Each reviewed list cites the recruitment cycle.
const studySyllabuses=Object.create(null);
const rrb='https://www.rrbcdg.gov.in/uploads/';
const ssc='https://ssc.gov.in/api/attachment/uploads/masterData/';
const wd='https://psc.wb.gov.in/Download?';
const core=['Mathematics','Reasoning','General Awareness'];
const generalTopics=['Current Affairs','History & Culture','Geography','Indian Polity','Economics','Science & Technology','Environment'];
const scienceTopics=['Physics','Chemistry','Biology'];
const four=[...core,'English'];
const group=(label,items)=>({label,items});
const cg=(items)=>group('Core subjects',items);
const ga=group('General Awareness — study areas',generalTopics);
const gs=group('General Science — study areas',scienceTopics);
const skills=(items)=>group('Skill / aptitude practice (where applicable)',items);
function syllabus(names,cycle,url,groups){for(const exam of names)studySyllabuses[exam]={cycle,url,groups};}
const jeSource=rrb+'2025/05-JE/052025JE-CEN.pdf';
const jeCommon=[...core,'General Science','Computer Awareness','Environment & Pollution'];
syllabus(['RRB JE'],'CEN 05/2025',jeSource,[
 cg(jeCommon),ga,gs,
 group('Technical — Electronics & Allied',[ 'Electronic Components & Materials','Electronic Devices & Circuits','Digital Electronics','Linear Integrated Circuits','Microprocessors & Microcontrollers','Electronic Measurements','Communication Engineering','Data Communication & Networks','Computer Programming','Basic Electrical Engineering']),
 group('Technical — Civil & Allied',['Civil & Allied Engineering','Civil Engineering Mechanics','Building Materials & Construction','Building Drawing & Maintenance','Concrete Technology','Surveying','Structural Engineering','Geotechnical Engineering','Transportation Engineering']),
 group('Technical — Electrical & Allied',['Electrical & Allied Engineering','Circuit Theory','Magnetic Circuits','AC Fundamentals','Electrical Measurements','Electrical Machines','Power Generation, Transmission & Distribution','Estimation & Costing','Electrical Energy Utilization','Basic Electronics']),
 group('Technical — Mechanical & Allied',['Mechanical & Allied Engineering','Mechanical Engineering Mechanics','Material Science','Strength of Materials','Machining & Manufacturing','Thermal Engineering'])
]);
syllabus(['RRB CMA'],'CEN 05/2025',jeSource,[cg(jeCommon),ga,gs,group('Technical — CMA',['Chemical & Metallurgical Science (CMA)'])]);
syllabus(['RRB Section Controller'],'CEN 04/2025',rrb+'2025/04-SCTRL/CEN042024-SectionController.pdf',[
 group('Analytical & mathematical capability',['Analytical and Mathematical Capability','Mathematics','Data Analysis & Interpretation']),
 group('Logical capability',['Logical Capability','Logical Reasoning','Reading Comprehension']),
 group('Mental reasoning',['Mental Reasoning']),skills(['CBAT'])
]);
const techSource=rrb+'2025/02-TECH/022025-CEN_updated.pdf';
syllabus(['RRB Technician Grade I'],'CEN 02/2025',techSource,[cg([...core,'Computer Awareness','Basic Science & Engineering']),ga,group('Basic Science & Engineering — study areas',['Physics Fundamentals','Electricity & Magnetism','Basic Electronics','Digital Electronics','Electronic Devices & Circuits','Microprocessors & Microcontrollers','Electronic Measurements'])]);
syllabus(['RRB Technician Grade III'],'CEN 02/2025',techSource,[cg([...core,'General Science']),ga,gs]);
const ntpcSource=rrb+'2024/05-NTPCG/Detailed%20CEN%2005-2024%20NTPC.pdf';
const ntpcGA=group('General Awareness — study areas',[...generalTopics,'General Science','Computer Awareness','Sports','Indian Transport Systems','Government Schemes']);
syllabus(['RRB NTPC Graduate'],'CEN 05/2024',ntpcSource,[cg(core),ntpcGA,skills(['CBAT','Typing'])]);
syllabus(['RRB Station Master'],'CEN 05/2024 (NTPC Station Master)',ntpcSource,[cg(core),ntpcGA,skills(['CBAT'])]);
syllabus(['RRB NTPC Under Graduate'],'CEN 07/2025',rrb+'2025/07-NTPCUG/072025NTPCUG-CEN.pdf',[cg(core),ntpcGA,skills(['Typing'])]);
syllabus(['RRB Isolated Categories'],'CEN 08/2025',rrb+'2025/08-ISOL/082025-ISOL_CEN.pdf',[cg([...core,'General Science','Professional Ability (post-specific)']),ga,gs,group('Junior Translator / Hindi only',['Hindi','English','Translation Practice'])]);
syllabus(['RRB Paramedical'],'CEN 03/2025',rrb+'2025/03-PMED/CEN%2003_2025.pdf',[cg([...core,'General Science','Professional Ability (post-specific)']),ga,gs]);
syllabus(['RRB ALP'],'CEN 01/2026 (Part B) / CEN 01/2025',rrb+'2026/01-ALP/012026ALP-CEN.pdf',[cg([...core,'General Science','Basic Science & Engineering']),gs,group('CBT-2 Part B — trade syllabus',['Trade Theory (chosen trade)']),skills(['CBAT'])]);
syllabus(['RRB Group D / Level 1'],'CEN 08/2024',rrb+'2024/08-LVL1/CEN%202024-08%20Level-1.pdf',[cg([...core,'General Science']),ga,gs]);
syllabus(['RPF Constable'],'CEN RPF 02/2024',rrb+'2024/RPF02-CONS/CEN%202024-02%20RPF-Const.pdf',[cg(core),ga]);
syllabus(['RPF Sub-Inspector'],'CEN RPF 01/2024',rrb+'rpf202401/CEN%202024-01%20RPF-SI.pdf',[cg(core),ga]);
const sscGA=group('General Awareness — study areas',['Current Affairs','History & Culture','Geography','Indian Polity','Economics','Science & Technology']);
syllabus(['SSC CGL'],'CGL 2026',ssc+'NoticeBoards/Notice_of_adv_cgl_2026.pdf',[cg([...four,'Computer Awareness']),sscGA,group('Tier-II post-specific papers',['Statistics','Finance & Economics','Accounting']),skills(['Data Entry Speed Test (DEST)'])]);
syllabus(['SSC CHSL'],'SSC published CHSL scheme',ssc+'Static/CHSL.pdf',[cg([...four,'Computer Awareness']),sscGA,skills(['Typing','Data Entry Skill Test'])]);
syllabus(['SSC MTS & Havaldar'],'MTS 2025',ssc+'NoticeBoards/Notice_of_adv_mts_2025.pdf',[cg(four),sscGA]);
syllabus(['SSC CPO'],'CPO 2025',ssc+'NoticeBoards/Notice_of_adv_capf_2025.pdf',[cg(four),sscGA]);
syllabus(['SSC Stenographer Grade C & D'],'Stenographer 2026',ssc+'NoticeBoards/Notice_of_adv_steno_2026.pdf',[cg(['Reasoning','General Awareness','English']),sscGA,skills(['Stenography — English','Stenography — Hindi'])]);
syllabus(['SSC JE'],'JE 2025',ssc+'NoticeBoards/Notice_of_adv_je_2025.pdf',[cg(['Reasoning','General Awareness']),sscGA,group('Engineering paper — choose your discipline',['Civil & Structural Engineering','Electrical Engineering','Mechanical Engineering'])]);
syllabus(['WBPSC Clerkship'],'Advt. 13/2023',wd+'param1=An_20231204154303_Clerkship.pdf&param2=advertisement',[cg(['English','Arithmetic','General Studies']),group('General Studies — study areas',['Current Affairs','General Science','Indian History','Indian Geography']),group('Part II — language and writing',['Bengali','Hindi','Urdu','Nepali','Santali','Report Writing','Precis & Summary','Translation Practice']),skills(['Computer Awareness','Typing'])]);
syllabus(['WBPSC Food SI'],'Advt. 04/2023',wd+'param1=An_20230822152428_Advt4-2023SIfood.pdf&param2=advertisement',[cg(['General Studies','Arithmetic']),group('General Studies — study areas',['Current Affairs','General Science','Indian History','Indian Geography','Mental Ability'])]);
syllabus(['WBPSC WBCS'],'WBCS 2025 onward (published scheme)',wd+'param1=20250425162408_S_S_WBCS2025.pdf&param2=advertisement',[cg(['General Studies','CSAT / General Studies II']),group('Study areas',['Current Affairs','History & Culture','Geography','Indian Polity','Economics','Environment','General Science','Mathematics','Reasoning','Reading Comprehension']),group('Mains preparation',['English','Bengali','Nepali','Essay','Optional Subject (where applicable)'])]);
syllabus(['UPSC Civil Services (IAS / IPS)'],'CSE 2026','https://upsc.gov.in/uploads/2026/05/Civil-Services-Preliminary-Examination-2026-Notice-E.pdf',[cg(['General Studies','CSAT']),group('General Studies — study areas',['Current Affairs','History & Culture','Geography','Indian Polity & Governance','Economics','Environment & Biodiversity','General Science','Science & Technology','International Relations','Social Justice & Society','Internal Security','Disaster Management','Ethics & Integrity']),group('CSAT — study areas',['Mathematics','Reasoning','Reading Comprehension','Data Interpretation']),group('Mains papers',['Essay','English','Indian Language (qualifying)','Optional Subject — Paper I','Optional Subject — Paper II'])]);
syllabus(['IBPS CSA / Clerk'],'CRP CSA XV (2025)','https://www.ibps.in/wp-content/uploads/DetailedNotification_CRP_CSA_XV_Final_for_Website_1.8.2025-1.pdf',[cg(['English','Mathematics','Reasoning','General / Financial Awareness'])]);
syllabus(['IBPS PO / MT'],'CRP PO/MT XV (2025)','https://www.ibps.in/wp-content/uploads/Process-for-Arriving-at-Standard-Scores-in-the-Online-CWE-After-ME-3.pdf',[cg(['English','Mathematics','Reasoning','Data Analysis & Interpretation','Banking / Economy / Financial Awareness']),group('Descriptive paper',['Letter Writing','Essay'])]);
const ibpsRrb='https://www.ibps.in/wp-content/uploads/CRP-RRBs-XIV_Final_AD_31.08.25.pdf';
syllabus(['IBPS RRB Office Assistant','IBPS RRB Officer Scale I'],'CRP RRB XIV (2025)',ibpsRrb,[cg(['Mathematics','Reasoning','General Awareness','Computer Awareness','English','Hindi'])]);
syllabus(['SBI PO'],'CRPD/PO/2024-25/22','https://sbi.co.in/documents/77530/43947057/261220241932-1_Detailed_Adv.2024_27.12.2024.pdf',[cg(['English','Mathematics','Reasoning','Computer Awareness','Data Analysis & Interpretation','Banking / Economy / General Awareness']),group('Descriptive communication',['Email Writing','Report Writing','Situation Analysis','Precis Writing'])]);
function studySyllabus(exam){
 const key=canonicalExam(exam),review=studySyllabuses[key];
 if(review)return review;
 // Unreviewed existing section metadata is clearly distinguished from a researched syllabus.
 const items=[...new Set(patternCatalog.filter(p=>examMatches(p.exam,key)).flatMap(p=>Object.keys(p.sections||{})))];
 return {cycle:'',url:'',groups:items.length?[group('Existing exam sections (not yet syllabus-reviewed)',items)]:[]};
}
const mockStudySubjects=['Full Mock Test','Sectional Mock Test'];
const mockStudyType=subject=>subject===mockStudySubjects[0]?'Full mock':subject===mockStudySubjects[1]?'Sectional':null;
// Mock practice is a study activity, not an official scored syllabus subject.
function studySubjectGroups(exam){
 const groups=studySyllabus(exam).groups;
 if(!groups.length)return [];
 return groups.some(g=>g.label==='Core subjects')
  ?groups.map(g=>g.label==='Core subjects'?group(g.label,[...g.items,...mockStudySubjects]):g)
  :[cg(mockStudySubjects),...groups];
}
function studyCatalogSubjects(exam){
 return [...new Set(studySubjectGroups(exam).flatMap(g=>g.items))];
}
function studyPreviousSubjects(exam){
 return [...new Set([...cleanPersonalPatterns(state.profile?.personalPatterns).filter(p=>examMatches(p.exam,exam)).map(p=>p.subject),...state.study.filter(r=>r.exam&&examMatches(r.exam,exam)&&!linkedMockForStudy(r.id)).map(r=>r.subject)].filter(x=>typeof x==='string'&&x.trim()))];
}
function studyExamChoices(old=null){return preferredOptions(old);}
function studySubjectControl(exam,old=null){
 const legacy=!!old&&!old.exam&&!exam;
 const same=!!old&&canonicalExam(old.exam||'')===canonicalExam(exam||'');
 const catalog=exam?studyCatalogSubjects(exam):[];
 const preserved=same&&old.subject?[old.subject]:[];
 if(!exam&&!legacy)return '<label class="field">Subject<select name="subject" disabled required><option value="">Choose an exam first</option></select></label>';
 if(legacy||catalog.length){
  const selected=same?old.subject:'',syll=studySyllabus(exam);
  const seen=new Set(),groups=legacy?[group('Previous study categories',subjects)]:studySubjectGroups(exam);
  const options=groups.map(g=>{const items=g.items.filter(x=>!seen.has(x)&&seen.add(x));return items.length?`<optgroup label="${esc(g.label)}">${mockOptions(items,selected)}</optgroup>`:'';}).join('');
  const historical=preserved.filter(x=>!seen.has(x));
  return `<label class="field">Subject<select name="subject" required><option value="">Select subject</option>${options}${historical.length?`<optgroup label="Previously recorded subject">${mockOptions(historical,selected)}</optgroup>`:''}</select></label>${legacy?'':syll.url?`<small class="subtle">Based on <a href="${esc(syll.url)}" target="_blank" rel="noopener noreferrer">${esc(syll.cycle)}</a> · verify new notices.</small>`:'<small class="subtle">Existing exam sections only; detailed syllabus not yet reviewed.</small>'}`;
 }
 const prior=[...new Set([...studyPreviousSubjects(exam),...preserved])].filter(v=>!mockStudyType(v));
 const manual=same&&old.subject&&!mockStudyType(old.subject);
 return `<label class="field">Subject<select name="subjectChoice" required><option value="">Select subject</option><optgroup label="Core subjects">${mockOptions(mockStudySubjects,'')}</optgroup><option value="manual" ${manual?'selected':''}>Other subject (enter manually)</option></select></label><label class="field" id="manualStudySubject" ${manual?'':'hidden'}>Subject name<input name="subject" ${manual?'required':'disabled'} maxlength="120" list="studySubjectSuggestions" placeholder="Enter syllabus subject" value="${esc(manual?old.subject:'')}"><datalist id="studySubjectSuggestions">${prior.map(v=>`<option value="${esc(v)}"></option>`).join('')}</datalist><small class="subtle">No verified subject list available. Enter the subject you are studying.</small></label>`;
}
function openStudyForm(old=null,draft=null){
 if(old?.id){const link=linkedMockForStudy(old.id);if(link){openSmartMock(link.record,link.kind);return;}}
 const base={...old,...draft};
 const opts=studyExamChoices(old);
 if(!old&&!opts.length){setPage('profile');toast('Select and save your preferred exams before logging study.');return;}
 editing={k:'study',id:old?.id||null,study:true,old};
 const exam=canonicalExam(base.exam||'');
 $('formTitle').textContent=old?'Edit study session':'Add study session';
 $('formHint').textContent=window.MissionCloud?.enabled?'Entries sync to your private account.':'Entries stay in this browser.';
 $('fields').innerHTML=`<div class="formgrid">
 ${smartMockField('date','Study date','date',base.date||(view==='study'?filter.date:today()),'required')}
 <label class="field">Exam<select name="exam" ${old&&!old.exam?'':'required'}><option value="">${old&&!old.exam?'Not specified (previous session)':'Select exam'}</option>${mockOptions(opts,exam,true)}</select></label>
 <div id="studySubjectSlot">${studySubjectControl(exam,draft?base:old)}</div>
 ${durationField('hours','Study duration',base.hours??1,3600,true)}
 <label class="field full">Notes<textarea name="notes">${esc(base.notes||'')}</textarea></label></div>`;
 const f=$('form').elements;f.exam.addEventListener('change',()=>{ $('studySubjectSlot').innerHTML=studySubjectControl(f.exam.value,old);$('formError').textContent=''; });
 $('form').querySelector('button[type=submit]').disabled=false;
 $('formError').textContent='';if(!$('dialog').open)$('dialog').showModal();
}
function activateStudyMock(f,subject){
 const type=mockStudyType(subject);if(!type||!f.exam.value)return false;
 const hours=parseDuration(f.hours.value,3600);
 openSmartMock(null,'mocks',{id:editing.id,exam:f.exam.value,date:f.date.value,minutes:Number.isFinite(hours)&&hours>0?hours*60:null,notes:f.notes.value,type});return true;
}
function validateStudySession(data,old=null){
 const exam=canonicalExam(data.exam||''),subject=String(data.subject||'').trim(),date=String(data.date||''),hours=Number(data.hours);
 const legacy=old&&!old.exam&&!exam;
 if(!legacy&&(!exam||!studyExamChoices(old).includes(exam)))return {error:'Choose an exam in your saved profile.'};
 if(!subject||subject.length>120)return {error:'Enter or select a valid study subject.'};
 if(mockStudyType(subject))return {error:'Use the mock details form to record this test.'};
 const catalog=studyCatalogSubjects(exam);
 const existing=old&&canonicalExam(old.exam||'')===exam&&old.subject===subject;
 if((legacy&&!subjects.includes(subject)&&!existing)||(catalog.length&&!catalog.includes(subject)&&!existing))return {error:'Choose a subject from this exam.'};
 if(!dateOK(date)||!Number.isFinite(hours)||hours<1/3600||hours>24)return {error:'Enter a study date and duration between 00:00:01 and 24:00:00.'};
 return {exam,subject,date,hours,notes:String(data.notes||'').trim()};
}
function submitStudySession(e){
 if(!editing?.study)return;
 const f=e.target.elements,old=editing.id?state.study.find(r=>r.id===editing.id):null;
 if(editing.id&&!old){$('formError').textContent='This session no longer exists.';return;}
 if(activateStudyMock(f,f.subjectChoice?.value||f.subject.value))return;
 const data=validateStudySession({exam:f.exam.value,subject:f.subject.value,date:f.date.value,hours:parseDuration(f.hours.value,3600,old?.hours),notes:f.notes.value},old);
 if(data.error){$('formError').textContent=data.error;return;}
 if(old){const i=state.study.findIndex(r=>r.id===old.id);state.study[i]={...old,...data};}else state.study.push({id:uid(),...data});
 persist();$('dialog').close();render();toast('Study session saved');editing=null;
}

const titles={study:'study session',mocks:'mock test',sections:'section record',cbat:'CBAT session',topics:'syllabus topic'};
function openForm(k,id){if(!schemas[k])return;let old=id?state[k].find(x=>x.id===id):null;if(k==='study'){openStudyForm(old);return;}if(['mocks','sections'].includes(k)&&(!old||old.entryMode==='automatic'||scoring(old))){openSmartMock(old,k);return;}editing={k,id};$('form').querySelector('button[type=submit]').disabled=false;let defaults={date:view==='study'?filter.date:today(),exam:'RRB NTPC Graduate',stage:'CBT-1',type:k==='cbat'?'Practice':'Full mock',total:100,marks:1,penalty:1/3,subject:'Mathematics',hours:1,count:5,pyqs:0,status:k==='topics'?'Not started':'Await CEN',cen:'2027',zone:normalProfile(state.profile).region||'Kolkata',family:'Shared'};if(k==='cbat')defaults.exam='RRB Station Master';let r={...defaults,...old};if(['mocks','sections'].includes(k))r.exam=canonicalExam(r.exam);if(k==='mocks'&&r.expected==null)r.expected=defaultDuration(r);if(k==='cbat'&&old)old.scores.forEach((v,i)=>r['score'+i]=v);$('formTitle').textContent=(id?'Edit ':'Add ')+titles[k];$('formHint').textContent=k==='mocks'||k==='sections'?'RRB +1 / −1/3 and SSC CGL Tier-I +2 / −0.5 are editable defaults. Verify the actual test rules.':(window.MissionCloud?.enabled?'Entries sync to your private account.':'Entries stay in this browser.');$('fields').innerHTML=`<div class="formgrid">${schemas[k].map(f=>{let v=r[f.key]??'',attrs=`name="${f.key}" ${f.optional?'':'required'}`;return `<label class="field ${f.type==='textarea'?'full':''}">${esc(f.label)}${f.type==='select'?`<select ${attrs}>${[...new Set([...(f.key==='exam'&&['mocks','sections'].includes(k)?preferredOptions(old):f.options),...(v&&!f.options.includes(v)?[v]:[])])].map(o=>`<option value="${esc(o)}" ${o===v?'selected':''}>${esc(f.key==='exam'?examLabel(o):o)}</option>`).join('')}</select>`:f.type==='textarea'?`<textarea ${attrs}>${esc(v)}</textarea>`:f.type==='duration'?`<input ${attrs} type="text" ${durationAttrs} value="${durationValue(v,60)}">`:`<input ${attrs} type="${f.type}" value="${esc(v)}" ${f.min!=null?'min="'+f.min+'"':''} ${f.max!=null?'max="'+f.max+'"':''} ${f.step!=null?'step="'+f.step+'"':''}>`}</label>`}).join('')}</div>${k==='mocks'||k==='sections'?'<div id="scorePreview" class="score-preview" aria-live="polite"></div>':''}`;$('formError').textContent='';$('dialog').showModal();if(k==='mocks'||k==='sections')$('form').elements.exam.addEventListener('change',e=>{let rule=examRule(e.target.value);$('form').elements.marks.value=rule.marks;$('form').elements.penalty.value=rule.penalty;if(k==='mocks') { $('form').elements.stage.value=e.target.value==='SSC CGL'?'Tier-I':'CBT-1'; $('form').elements.expected.value=durationValue(defaultDuration({exam:e.target.value,stage:$('form').elements.stage.value}),60); }updatePreview();});updatePreview();}
function updatePreview(){if(editing?.study)return;if(editing?.smart){updateSmartPreview();return;}const p=$('scorePreview');if(!p)return;const f=$('form').elements;let both=f.correct.value!==''&&f.wrong.value!=='';f.attempted.readOnly=both;if(both)f.attempted.value=Number(f.correct.value)+Number(f.wrong.value);let x=scoring(Object.fromEntries(['total','attempted','correct','wrong','marks','penalty','exam'].map(k=>[k,f[k].value])));p.innerHTML=x?`<strong>Calculated score</strong><div class="score-grid">${[['Net',scoreLabel(x.net,x.rawEntered)+' / '+x.max],['Skipped',x.skipped],['Score',pct(x.pct)],['Accuracy',accuracyLabel(x)],['Coverage',pct(x.coverage)]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>`:'Enter total, correct and wrong for the live score calculation. Incomplete records may still be saved.';}
$('form').addEventListener('input',updatePreview);$('form').addEventListener('change',e=>{if(editing?.study){const f=$('form').elements;if(e.target.name==='subjectChoice'){if(activateStudyMock(f,e.target.value))return;const manual=e.target.value==='manual';$('manualStudySubject').hidden=!manual;f.subject.disabled=!manual;f.subject.required=manual;}else if(e.target.name==='subject'&&activateStudyMock(f,e.target.value))return;return;}if(editing?.smart){const f=$('form').elements;if(e.target.name==='exam'){const ps=patternsFor(f.exam.value);f.stage.innerHTML=mockOptions(ps.length?ps.map(p=>p.stage):['Objective test'],ps[0]?.stage||'Objective test');if(f.subject)f.subject.innerHTML=mockOptions(mockSectionOptions(f.exam.value,f.stage.value),'');f.custom.checked=false;syncMockPattern(true);}else if(e.target.name==='stage'||e.target.name==='type'||e.target.name==='subject'){if(e.target.name==='stage'){const opts=mockSectionOptions(f.exam.value,f.stage.value),subject=opts.includes(f.subject.value)?f.subject.value:'';f.subject.innerHTML=mockOptions(opts,subject);}f.custom.checked=false;syncMockPattern(true);}else if(e.target.name==='custom'){syncMockPattern(false);}updateSmartPreview();return;}if(e.target.name==='stage'&&$('form').elements.expected){let f=$('form').elements;f.expected.value=durationValue(defaultDuration({exam:f.exam.value,stage:f.stage.value}),60);}updatePreview();});
$('form').addEventListener('submit' ,e=>{e.preventDefault();if(!editing)return;if(editing?.study){submitStudySession(e);return;}if(editing?.smart){submitSmartMock(e);return;}let {k,id}=editing,r={id:id||uid()};let data=new FormData(e.target);for(let f of schemas[k]){let v=data.get(f.key);r[f.key]=f.type==='duration'?parseDuration(v,60,id?state[k].find(x=>x.id===id)?.[f.key]:null):f.type==='number'?(v===''?null:Number(v)):String(v||'').trim();if(f.type==='duration'&&r[f.key]!==null&&(!Number.isFinite(r[f.key])||r[f.key]<0||f.key==='expected'&&r[f.key]===0)){$('formError').textContent='Enter valid durations as HH:MM:SS.';return;}};if(k==='mocks'||k==='sections'){if(r.attempted>r.total||r.correct!=null&&r.correct>r.attempted||r.wrong!=null&&r.wrong>r.attempted||r.correct!=null&&r.wrong!=null&&r.correct+r.wrong!==r.attempted){$('formError').textContent='Correct + wrong must equal attempted, and attempts cannot exceed total questions.';return}}if(k==='cbat'){r.scores=Array.from({length:5},(_,i)=>r['score'+i]);for(let i=0;i<5;i++)delete r['score'+i];if(r.scores.filter(x=>x!=null).length>r.count){$('formError').textContent='More scores than required batteries.';return}}if(id){let i=state[k].findIndex(x=>x.id===id);state[k][i]={...state[k][i],...r}}else state[k].push(r);persist();$('dialog').close();render();toast('Record saved')});for(let id of ['closeDialog','cancel'])$(id).onclick=()=>{$('dialog').close();editing=null;};
function setSidebar(open){const side=$('sidebar');if(!side)return;side.classList.toggle('open',open);$('menu').setAttribute('aria-expanded',String(open));$('sidebarOverlay').hidden=!open;}
function setPage(p){if(p==='applications')p='overview';if(!STUDY_INTELLIGENCE_ENABLED&&p==='intelligence')p='overview';if(!RESOURCES_ENABLED&&p==='resources')p='overview';if(p==='sections'){p='mocks';filter.type='Sectional';filter.subject='All';}if(!pages.some(x=>x[0]===p))return;view=p;location.hash=p;setSidebar(false);render();window.scrollTo(0,0)}
function exportData(){let blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='XamPilot_private_backup_'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Backup exported')}
document.addEventListener('click',e=>{let b=e.target.closest('button,[data-page]');if(!b)return;if(b.dataset.page){e.preventDefault();if(b.dataset.focusExam){filter.exam=b.dataset.focusExam;filter.stage=b.dataset.focusStage||'All';filter.type=b.dataset.focusType||'All';filter.subject=b.dataset.focusSubject||'All';filter.period='Settings';}if(b.dataset.examLink){filter.exam=b.dataset.examLink;filter.stage='All';filter.type='Full mock';filter.subject='All';filter.period='Settings';}setPage(b.dataset.page);return}if(b.dataset.edit){let [k,id]=b.dataset.edit.split(':');openForm(k,id);return}if(b.dataset.delete){let [k,id]=b.dataset.delete.split(':');if(confirm((k==='study'&&linkedMockForStudy(id)||['mocks','sections'].includes(k)&&state[k].find(r=>r.id===id)?.studyId)?'Delete this mock and its linked study session?':'Delete this record?')){deleteRecord(k,id);persist();render();toast('Record deleted')}return}let a=b.dataset.action;if(!a)return;if(a==='mock-prev'||a==='mock-next'){mockHistoryPage+=a==='mock-next'?1:-1;render();$('mockHistoryCard')?.scrollIntoView?.({block:'start',behavior:'instant'});return;}if(a==='ai-generate'){void generateRoutine(true);return;}if(a==='ai-time'||a==='ai-reset-time'){setRoutineTime(a==='ai-reset-time');return;}if(['mocks','sections'].includes(a))openStudyForm();else if(schemas[a])openForm(a);else if(a==='import')$('fileInput').click();else if(a==='export')exportData();else if(a==='compare-refresh')void loadComparison();else if(a==='cloud-retry')void window.MissionCloud.retry();else if(a==='cloud-reload')void window.MissionCloud.reload();else if(a==='cloud-signout')void window.MissionCloud.signOut();else if(a==='cloud-delete-profile')window.MissionCloud.openDeleteProfile();else if(a==='cloud-migrate'){try{let old=validateBackup(JSON.parse(localStorage.getItem(KEY)));if(confirm('Replace your signed-in workspace with the old records from this browser? Export your current workspace first.')){old.profile=normalProfile(state.profile);state=old;persist();render();toast('Imported browser records; check cloud sync status.');}}catch(e){toast('No valid previous browser workspace found.');}}else if(a==='today'){filter.date=today();render()}else if(a==='reset'&&confirm('Delete all records from the active workspace? This cannot be undone without a backup.')){let profile=normalProfile(state.profile);state=blank();state.profile=profile;persist();render();toast('Workspace reset')}});document.addEventListener('change',e=>{let el=e.target;if(el.dataset.geminiConsent){state.aiDailyRoutine={...routinePrefs(),geminiConsent:el.checked,auto:el.checked?routinePrefs().auto===true:false};routineError='';persist();render();return;}if(el.dataset.aiAuto){state.aiDailyRoutine={...routinePrefs(),auto:el.checked};routineError='';persist();render();return;}if(el.dataset.focus==='exam'){focusExam=el.value;routineError='';render();return;}if(el.dataset.compare){compareFilter[el.dataset.compare]=el.dataset.compare==='rank'?rankMetric(el.value):el.value;render();return;}if(el.dataset.filter){filter[el.dataset.filter]=el.value;if(el.dataset.filter==='type')filter.subject='All';render()}if(el.dataset.topicStatus){let r=state.topics.find(x=>x.id===el.dataset.topicStatus);r.status=el.value;persist();render()}if(el.dataset.setting){let v=el.dataset.setting==='target'?parseDuration(el.value,3600,state.settings.target):Number(el.value);if(!el.checkValidity()||!Number.isFinite(v)||el.dataset.setting==='target'&&(v<1||v>24)){toast('Enter a valid setting');render();return}let key=el.dataset.setting;state.settings[key]=['accuracy','score'].includes(key)?v/100:v;if(key==='window'){filter.period='Settings';compareFilter.days='Settings';}persist();toast('Setting saved');render()}});$('menu').onclick=()=>setSidebar(!$('sidebar').classList.contains('open'));$('sidebarOverlay').onclick=()=>setSidebar(false);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('sidebar')?.classList.contains('open')){setSidebar(false);$('menu').focus();}});window.addEventListener('hashchange',()=>{let h=location.hash.slice(1);if(!RESOURCES_ENABLED&&h==='resources'){setPage('overview');return;}if(h==='sections'){setPage('sections');return;}if(h!==view&&pages.some(x=>x[0]===h)){view=h;render()}});window.addEventListener('resize',()=>{if(window.innerWidth>860&&$('sidebar')?.classList.contains('open'))setSidebar(false);drawTrend()});document.fonts?.ready.then(()=>requestAnimationFrame(drawTrend));
// Local XLSX reader: uses ZIP directory and browser deflate implementation. Does not make network calls.
async function xlsxRead(file){let buf=await file.arrayBuffer(),view=new DataView(buf),bytes=new Uint8Array(buf),dec=new TextDecoder(),end=-1;for(let i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-65557);i--)if(view.getUint32(i,true)===0x06054b50){end=i;break}if(end<0)throw Error('Invalid XLSX ZIP package');let count=view.getUint16(end+10,true),off=view.getUint32(end+16,true),zip={};if(count>1000)throw Error('Workbook archive too large');for(let i=0;i<count;i++){if(view.getUint32(off,true)!==0x02014b50)throw Error('Invalid ZIP directory');let method=view.getUint16(off+10,true),size=view.getUint32(off+20,true),plain=view.getUint32(off+24,true),n=view.getUint16(off+28,true),extra=view.getUint16(off+30,true),comm=view.getUint16(off+32,true),loc=view.getUint32(off+42,true),name=dec.decode(bytes.slice(off+46,off+46+n));if(plain>50e6)throw Error('Workbook entry exceeds safe size');zip[name]={method,size,loc};off+=46+n+extra+comm}async function get(name){let e=zip[name];if(!e)return null;let start=e.loc+30+view.getUint16(e.loc+26,true)+view.getUint16(e.loc+28,true),part=bytes.slice(start,start+e.size);if(e.method===0)return dec.decode(part);if(e.method!==8)throw Error('Unsupported workbook compression');return dec.decode(await new Response(new Blob([part]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}const parse=txt=>new DOMParser().parseFromString(txt,'application/xml'),els=(n,k)=>Array.from(n.getElementsByTagNameNS('*',k)),str=await get('xl/sharedStrings.xml'),shared=str?els(parse(str),'si').map(e=>els(e,'t').map(t=>t.textContent).join('')):[],wb=parse(await get('xl/workbook.xml')),rel=parse(await get('xl/_rels/workbook.xml.rels')),map=Object.fromEntries(els(rel,'Relationship').map(e=>[e.getAttribute('Id'),e.getAttribute('Target')])),sheets={};for(let s of els(wb,'sheet')){let id=s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')||s.getAttribute('r:id'),path=map[id];if(!path)continue;path=path.startsWith('/')?path.slice(1):'xl/'+path;let xml=await get(path);if(!xml)continue;let data=[];for(let rr of els(parse(xml),'row')){let cells=[];for(let c of els(rr,'c')){let col=(c.getAttribute('r')||'A1').match(/^[A-Z]+/)[0],n=0;for(let ch of col)n=n*26+ch.charCodeAt(0)-64;let t=c.getAttribute('t'),v=els(c,'v')[0]?.textContent??null;if(t==='inlineStr')v=els(c,'t').map(t=>t.textContent).join('');else if(t==='s')v=shared[Number(v)]??'';else if(t==='str'){}else if(t==='e')v=null;else if(v!==null&&v!=='')v=Number(v);cells[n-1]=v}data[Number(rr.getAttribute('r'))-1]=cells}sheets[s.getAttribute('name')]=data}return sheets}
const excelDate=v=>typeof v==='number'&&v>10000?new Date(Date.UTC(1899,11,30)+Math.floor(v)*864e5).toISOString().slice(0,10):dateOK(v)?v:'';const timeMin=v=>typeof v==='number'?v*1440:typeof v==='string'&&/^\d+:\d+$/.test(v)?Number(v.split(':')[0])+Number(v.split(':')[1])/60:null;const normalExam=e=>e==='RRB NTPC Undergraduate'?'RRB NTPC Under Graduate':e;const maybeNum=v=>v==null||v===''?null:Number(v);
function migrate(sheets){let n=blank(),daily=sheets['Daily Tracker'],mocks=sheets['Mock Tracker'],sections=sheets['Section Analysis'];if(!daily||!mocks||!sections)throw Error('Expected Daily Tracker, Mock Tracker and Section Analysis worksheets.');let upgraded=daily[3]?.[0]==='Date'&&daily[3]?.[2]==='Mathematics';if(upgraded){for(let r of daily.slice(4)){if(!r)continue;let date=excelDate(r[0]);if(!date)continue;let tags=['Mathematics','Reasoning','General Awareness','General Science','Technical / Computers','Current Affairs','Revision / Mock / CBAT'];tags.forEach((subject,i)=>{let hours=maybeNum(r[i+2]);if(hours!=null&&hours>0)n.study.push({id:uid(),date,subject,hours,notes:r[12]||''})})}}else{for(let r of daily.slice(3)){if(!r)continue;let date=excelDate(r[0]),subject=r[2],hours=maybeNum(r[7]);if(!date||!hours||!subject)continue;if(['Revision / PYQ','Mock Test / Analysis'].includes(subject))subject='Revision / Mock / CBAT';n.study.push({id:uid(),date,subject,hours,notes:r[6]||'',originalStart:r[3],originalEnd:r[4],originalStatus:r[5]})}}
let updated=mocks[3]?.[3]==='Stage';for(let r of mocks.slice(4)){if(!r||!excelDate(r[0])||!r[1])continue;let exam=normalExam(r[1]),rule=examRule(exam),common={id:uid(),date:excelDate(r[0]),exam,name:r[2]||'Imported test',marks:rule.marks,penalty:rule.penalty};n.mocks.push(updated?{...common,stage:r[3]||'Unknown',type:r[4]||'Full mock',total:maybeNum(r[5]),attempted:maybeNum(r[6]),correct:maybeNum(r[7]),wrong:maybeNum(r[8]),minutes:timeMin(r[14]),expected:maybeNum(r[15]),notes:r[18]||'',originalNet:r[17]}:{...common,stage:r[1].includes('NTPC')?'CBT-1':'Unknown',type:r[2]==='Exam Day'?'Actual exam':'Full mock',total:maybeNum(r[3]),attempted:maybeNum(r[4]),correct:maybeNum(r[5]),wrong:maybeNum(r[6]),minutes:timeMin(r[11]),expected:maybeNum(r[14]),notes:r[12]||'',originalNet:r[8]})}
for(let r of sections.slice(4)){if(!r||!excelDate(r[0])||!r[1])continue;let exam=normalExam(r[1]),rule=examRule(exam);n.sections.push({id:uid(),date:excelDate(r[0]),exam,name:r[2],subject:r[3]==='General Awerness'?'General Awareness':r[3],total:maybeNum(r[4]),attempted:maybeNum(r[5]),correct:maybeNum(r[6]),wrong:maybeNum(r[7]),minutes:timeMin(r[11]),marks:rule.marks,penalty:rule.penalty})}
for(let r of (sheets['Applications']||[]).slice(4)){if(!r||!r[0])continue;n.applications.push({id:uid(),exam:String(r[0]),cen:String(r[1]||''),zone:r[2]||'',status:r[4]||'Await CEN',release:excelDate(r[5]),opens:excelDate(r[6]),deadline:excelDate(r[7]),applied:excelDate(r[8]),examDate:excelDate(r[9]),raw:maybeNum(r[13]),normalized:maybeNum(r[14]),notes:[r[3],r[10],r[15]].filter(Boolean).join(' | ')})}for(let r of (sheets['CBAT Tracker']||[]).slice(4)){if(!r||!excelDate(r[0]))continue;n.cbat.push({id:uid(),date:excelDate(r[0]),exam:r[1],type:r[2],name:r[3],scores:r.slice(4,9).map(maybeNum),count:maybeNum(r[9]),notes:r[12]||''})}if((sheets['Technical Prep']||[]).slice(4).some(r=>r?.[0]))n.topics=n.topics.filter(t=>!(t.family==='RRB'&&t.subject==='Technical / Computers'));for(let r of (sheets['Technical Prep']||[]).slice(4)){if(!r||!r[0])continue;n.topics.push({id:uid(),family:'RRB',subject:'Technical / Computers',name:r[0]+': '+r[1],status:r[4]||'Not started',pyqs:num(r[5]),next:excelDate(r[7]),notes:r[8]||''})}let setup=sheets.Setup;if(setup){const labels={'daily study target (hours)':'target','target mock tests per week':'weeklyMocks','target mock accuracy (%)':'accuracy','daily target (hours)':'target','weekly mock target':'weeklyMocks','rolling window (days)':'window','target accuracy':'accuracy','cbat t-score threshold':'cbat','mock score target (%)':'score'};for(let r of setup){if(!r)continue;let key=labels[String(r[0]||'').trim().toLowerCase()];if(key&&r[1]!=null&&r[1]!=='')n.settings[key]=r[1];}}return validateBackup(n)}
function validateBackup(x){
 if(!x||x.version!==1||['study','mocks','sections','cbat','applications','topics'].some(k=>!Array.isArray(x[k])))throw Error('Not a valid XamPilot JSON backup.');
 for(let k of ['study','mocks','sections','cbat','applications','topics'])if(x[k].some(r=>!r||typeof r!=='object'||typeof r.id!=='string'))throw Error('Invalid record in backup.');
 const defaults=blank().settings, previous=x.settings&&typeof x.settings==='object'?x.settings:{}, corrected=[];
 const rules={target:[1,24],weeklyMocks:[1,50],window:[1,365],accuracy:[0,1],score:[0,1],cbat:[1,100]};
 const clean={...previous};
 for(const [k,[lo,hi]] of Object.entries(rules)){
  let original=previous[k],n=typeof original==='number'?original:typeof original==='string'&&original.trim()?Number(original.trim().replace(/%$/,'')):NaN;
  if(['accuracy','score'].includes(k)&&(typeof original==='string'&&original.trim().endsWith('%')||n>1&&n<=100))n/=100;
  if(!Number.isFinite(n)||n<lo||n>hi||(['window','weeklyMocks'].includes(k)&&!Number.isInteger(n))){n=defaults[k];if(original!==undefined)corrected.push(k);}
  else if(n!==original&&original!==undefined)corrected.push(k);
  clean[k]=n;
 }
 x.settings=clean;x.profile=normalProfile(x.profile);validatePreparationData(x);
 for(const r of x.cbat)if(!Array.isArray(r.scores)){r.originalScores=r.scores??null;r.scores=[];corrected.push('CBAT score format');}
 if(corrected.length){x.recovery={...(x.recovery||{}),adjustedSettings:[...new Set(corrected)],originalSettings:{...previous,...(x.recovery?.originalSettings||{})}};}
 return x;
}
$('fileInput').addEventListener('change',async e=>{let file=e.target.files[0];if(!file)return;let owner=window.MissionCloud?.accountInfo();try{if(file.size>50e6)throw Error('File exceeds 50 MB limit');toast('Reading file locally…');let n=file.name.toLowerCase().endsWith('.json')?validateBackup(JSON.parse(await file.text())):migrate(await xlsxRead(file));if(owner?.enabled&&(owner.generation!==window.MissionCloud.accountInfo().generation||!window.MissionCloud.accountInfo().ready))throw Error('Account changed during import. Sign in and try again.');if(!confirm(`Import ${n.study.length} study sessions, ${n.mocks.length} mock records and ${n.sections.length} section records? This replaces the active workspace. Export a backup first if needed.`))return;n.imported=file.name;n.profile=normalProfile(state.profile);state=n;persist();setPage('overview');toast('Import complete. Check sync status if signed in.')}catch(e){toast('Import failed: '+e.message)}finally{$('fileInput').value=''}});
view=location.hash.slice(1)||'overview';if(view==='applications'||!STUDY_INTELLIGENCE_ENABLED&&view==='intelligence'||!RESOURCES_ENABLED&&view==='resources'){view='overview';location.hash='overview';}if(view==='sections'){view='mocks';filter.type='Sectional';location.hash='mocks';}if(window.MissionCloud)window.MissionCloud.start({blank,validate:validateBackup,setState:v=>{state=v;resetResourceSession();resetPreparationUI();routineError='';routineAttempt='';routineBusy=null;clearTimeout(routineTimer)},render,toast,identityHeader,setExamPatterns,onboardingCatalog:()=>catalogNames().map(id=>({id,label:examLabel(id),group:examGroup(id)}))});else render();

startHeaderClock();
