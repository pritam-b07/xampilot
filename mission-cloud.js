/* XamPilot cloud adapter. Auth and PostgreSQL RLS via Supabase, with revision-checked writes.
   This module never stores plaintext passwords or exposes secret/service-role credentials. */
(() => {
  'use strict';
  const config = window.MISSION_CONFIG || {};
  const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(config.supabaseUrl || '') && typeof config.supabasePublishableKey === 'string' && config.supabasePublishableKey.length > 20 && !config.supabasePublishableKey.startsWith('sb_secret_');
  const enabled = configured && config.requireAuth === true;
  let client, hooks, account = null, revision = 0, pending = null, inflight = null, conflict = false, ready = false, loading = false, generation = 0, recovery = false, mode = 'login', dirty = false;
  let deleting = false, deletedId = null;
  const $ = id => document.getElementById(id);
  const clone = x => JSON.parse(JSON.stringify(x));
  const root = () => location.origin + location.pathname;
  const show = (id, visible) => $(id).hidden = !visible;
  const status = (label, cls='') => { const node=$('syncStatus'); if(node){node.textContent=label;node.className='sync-state '+cls;} };
  function closeAccountMenu(focus=false){const menu=$('accountDropdown'),toggle=$('accountToggle');if(!menu||!toggle)return;menu.hidden=true;toggle.setAttribute('aria-expanded','false');if(focus)toggle.focus();}
  function header(){let ei=$('accountInfo');if(!ei)return;if(!enabled){ei.replaceChildren();return;}if(!$('headerDisplayName')){
    ei.innerHTML='<button type="button" id="accountToggle" class="header-account" aria-label="Account menu" aria-expanded="false" aria-controls="accountDropdown"><span id="headerAvatar" class="header-avatar"></span><span class="header-account-copy"><strong id="headerDisplayName">My account</strong><span id="syncStatus" class="sync-state"></span></span><span class="account-chevron" aria-hidden="true"></span></button><div id="accountDropdown" class="account-dropdown" hidden><button type="button" data-page="profile"><span class="account-menu-icon" aria-hidden="true">⚙</span>Account Settings</button><button type="button" class="account-menu-logout" data-action="cloud-signout"><span class="account-menu-icon" aria-hidden="true">↪</span>Log Out</button></div>';
    const toggle=$('accountToggle'),menu=$('accountDropdown');
    toggle.addEventListener('click',()=>{const open=menu.hidden;menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));});
    toggle.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();menu.hidden=false;toggle.setAttribute('aria-expanded','true');menu.querySelector('button')?.focus();}});
    menu.addEventListener('keydown',e=>{const items=[...menu.querySelectorAll('button')],i=items.indexOf(document.activeElement);if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();let next=e.key==='Home'?0:e.key==='End'?items.length-1:(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;items[next]?.focus();}});
    menu.addEventListener('click',e=>{if(e.target.closest('button'))closeAccountMenu(true);});
    ei.onfocusout=e=>{if(e.relatedTarget&&!ei.contains(e.relatedTarget))closeAccountMenu();};
  }
    if(!dirty&&!conflict)status('Cloud synced');else if(conflict)status('Conflict · export backup','error');else if(!$('syncStatus').textContent)status('Sync pending','warn');
    $('storageMode').textContent='Private cloud workspace';$('storageHint').textContent='Saved to your Supabase account.';hooks.identityHeader?.();}
  document.addEventListener('click',e=>{if(!$('accountInfo')?.contains(e.target))closeAccountMenu();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('accountDropdown')&&!$('accountDropdown').hidden){e.preventDefault();closeAccountMenu(true);}});

  function message(text, bad=false){let node=$('authMessage');if(node){node.textContent=text;node.className='auth-message'+(bad?' error':'');node.hidden=false;}}
  // Signup drafts live only in this tab's memory. Passwords never enter metadata or storage.
  const escapeAuth=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const signupDefaults=()=>{const s=hooks.blank().settings;return {target:s.target,weeklyMocks:s.weeklyMocks,accuracy:Math.round(s.accuracy*100),score:Math.round(s.score*100)};};
  const signupCatalog=()=>hooks.onboardingCatalog?.()||[];
  let signupDraft=null,signupBusy=false;
  const newDraft=()=>({step:1,name:'',email:'',password:'',confirmation:'',exams:new Set(),query:'',targets:signupDefaults()});
  const targetSpecs=[['target','Daily study duration',1,24,1],['weeklyMocks','Weekly full mocks',1,50,1],['accuracy','Accuracy target',0,100,1],['score','Score target',0,100,1]];
  const durationLabel=n=>String(Math.floor(n)).padStart(2,'0')+':'+String(Math.round((n%1)*60)).padStart(2,'0')+':00';
  const targetLabel=(key,value)=>key==='target'?durationLabel(value):key==='weeklyMocks'?String(value):value+'%';
  const validEmail=value=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)&&value.length<=254;
  function metadataFor(d){return {name:d.name,preferredExams:[...d.exams],settings:{target:d.targets.target,weeklyMocks:d.targets.weeklyMocks,accuracy:d.targets.accuracy/100,score:d.targets.score/100}};}
  function initialWorkspace(user){
    const base=hooks.blank(),data=user?.user_metadata?.xampilot_onboarding;
    if(!data||typeof data!=='object'||!base.profile||!base.settings)return base;
    if(typeof data.name==='string')base.profile.name=data.name.trim().slice(0,100);
    if(Array.isArray(data.preferredExams)){
      // Authentication metadata is user-editable: validate all inputs. Keep names from the
      // existing bundled exam catalogue.
      const allowed=new Set(signupCatalog().map(e=>e.id));
      base.profile.preferredExams=[...new Set(data.preferredExams.filter(e=>typeof e==='string'&&allowed.has(e)))].slice(0,300);
    }
    for(const [k,,lo,hi] of targetSpecs){const n=data.settings?.[k],min=['accuracy','score'].includes(k)?lo/100:lo,max=['accuracy','score'].includes(k)?hi/100:hi;if(typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max&&(k!=='weeklyMocks'||Number.isInteger(n)))base.settings[k]=n;}
    return hooks.validate(base);
  }
  const missionBrand=()=>`<div class="auth-brand"><div class="auth-logo"><span class="mark" aria-hidden="true"></span><span class="auth-wordmark">Xam<b>Pilot</b></span></div><div class="onboarding-hero"><span class="onboarding-tag">YOUR PREPARATION WORKSPACE</span><h1>Prepare with purpose.<br><em>Progress with clarity.</em></h1><p>Track your goals, strengthen your preparation and build consistency.</p><div class="onboarding-chart"><div class="onboarding-row"><strong>Mission overview</strong><small>Sample data</small></div><div class="onboarding-metrics"><div><small>Readiness</small><strong>76<span>/100</span></strong></div><div><small>Weekly study</small><strong>42h</strong></div></div><div class="onboarding-bars" aria-hidden="true">${[54,75,90,67,82,100,78].map(n=>'<i style="height:'+n+'%"></i>').join('')}</div><div class="onboarding-days" aria-hidden="true">${['M','T','W','T','F','S','S'].map(d=>'<span>'+d+'</span>').join('')}</div></div></div><div class="onboarding-security">◈ Your preparation. Your private workspace.</div></div>`;
  const themeButton=()=>'<button type="button" class="auth-theme" id="authTheme">'+(window.XamShell?.isDark?.()?'☀ Light mode':'☾ Dark mode')+'</button>';
  const loginShell=(title,desc,content,links='',step=0)=>missionBrand()+`<div class="auth-panel"><section class="auth-box onboarding-box"><div class="onboarding-top"><span>${step?'Step '+step+' of 4':''}</span>${themeButton()}</div>${step?'<div class="onboarding-progress" role="progressbar" aria-label="Onboarding progress" aria-valuemin="1" aria-valuemax="4" aria-valuenow="'+step+'">'+[1,2,3,4].map(n=>'<i class="'+(n<=step?'on':'')+'"></i>').join('')+'</div><div class="onboarding-step-caption">0'+step+' · '+['YOUR ACCOUNT','YOUR MISSION','YOUR TARGETS','LAUNCH'][step-1]+'</div>':''}<h2 id="authTitle" tabindex="-1">${title}</h2><p>${desc}</p><div id="authMessage" class="auth-message" role="status" aria-live="polite" hidden></div>${content}<div class="auth-links">${links}</div><div class="onboarding-footer">Secure authentication · Private by design</div></section></div>`;
  const passwordField=(label,name,autocomplete='new-password')=>`<label class="field">${label}<span class="auth-password"><input name="${name}" type="password" ${autocomplete==='new-password'?'minlength="8"':''} maxlength="256" autocomplete="${autocomplete}" required><button type="button" class="auth-reveal" aria-label="Show ${label.toLowerCase()}" aria-pressed="false">Show</button></span></label>`;
  function bindAuthChrome(){
    const screen=$('authScreen');
    screen.querySelectorAll('[data-auth-mode]').forEach(b=>b.onclick=()=>{if(!signupBusy)authScreen(b.dataset.authMode);});
    const theme=$('authTheme');if(theme)theme.onclick=()=>{const shell=window.XamShell;if(!shell)return;shell.setTheme(shell.isDark()?'light':'dark');theme.textContent=shell.isDark()?'☀ Light mode':'☾ Dark mode';};
    screen.querySelectorAll('.auth-reveal').forEach(b=>b.onclick=()=>{const input=b.parentElement.querySelector('input'),show=input.type==='password';input.type=show?'text':'password';b.textContent=show?'Hide':'Show';b.setAttribute('aria-pressed',String(show));b.setAttribute('aria-label',(show?'Hide ':'Show ')+(input.name==='confirmation'?'confirmation password':'password'));});
    if($('authRetry'))$('authRetry').onclick=()=>location.reload();
  }
  function authScreen(next='login',detail=''){
    const deletionDialog=$('deleteProfileDialog');if(deletionDialog)deletionDialog.remove();
    ready=false;mode=next;if(next!=='signup'){signupDraft=null;signupBusy=false;}else signupDraft=newDraft();
    if($('dialog')?.open)$('dialog').close();$('fields').replaceChildren();$('content').replaceChildren();$('accountInfo').replaceChildren();show('appShell',false);show('authScreen',true);
    if(next==='signup'){renderSignup();return;}
    let title,desc,content='',links='';
    if(next==='setup'){title='Cloud setup required';desc='The database connection is not ready.';content='<button class="btn primary" id="authRetry">Retry connection</button>';}
    else if(next==='loading'){title='Loading your workspace';desc='Checking your account and private records…';}
    else if(next==='verify'){title='Check your email';desc='If your registration is eligible, a confirmation email will arrive shortly. Open the link to activate your account, then sign in.';content='<div class="onboarding-verify">✉ <strong>Verify your email address</strong><p>Your exam choices and targets will be applied when your private workspace is first created.</p></div><button class="btn primary" data-auth-mode="login">Back to sign in</button>';}
    else if(next==='recovery'){title='Set a new password';desc='Choose a new password for your account.';content='<form id="authForm">'+passwordField('New password','password')+passwordField('Confirm password','confirmation')+'<button class="btn primary" type="submit">Update password</button></form>';}
    else{const reset=next==='reset';title=reset?'Reset your password':'Welcome back';desc=reset?'We will send a password reset link to your email.':'Sign in to continue your preparation.';content='<form id="authForm"><label class="field">Email address<input name="email" type="email" autocomplete="username" required maxlength="254"></label>'+(reset?'':passwordField('Password','password','current-password'))+'<button class="btn primary" type="submit">'+(reset?'Send reset link':'Sign in')+'</button></form>';links=reset?'<button data-auth-mode="login">Back to sign in</button>':'<button data-auth-mode="signup">Create account</button><button data-auth-mode="reset">Forgot password?</button>';}
    $('authScreen').innerHTML=loginShell(title,desc,content,links);if(detail)message(detail,next==='setup');bindAuthChrome();if($('authForm'))$('authForm').onsubmit=submitAuth;
  }
  function signupButtons(label,back=true,skip=false){return '<div class="onboarding-actions">'+(back?'<button class="btn" type="button" id="signupBack">← Back</button>':'')+'<button class="btn primary" type="submit">'+label+' →</button></div>'+(skip?'<button type="button" class="onboarding-skip" id="signupSkip">Skip for now</button>':'');}
  function renderSignup(focus=false){
    const d=signupDraft;if(!d||mode!=='signup')return;let title,desc,fields='';
    if(d.step===1){title='Create your account';desc='Start your personal preparation journey.';fields='<label class="field">Full name<input name="name" autocomplete="name" maxlength="100" required></label><label class="field">Email address<input name="email" type="email" autocomplete="email" maxlength="254" required></label>'+passwordField('Password','password')+'<div class="auth-strength" aria-hidden="true"><i></i><i></i><i></i><i></i></div><p class="auth-help" id="signupStrength" aria-live="polite"></p>'+passwordField('Confirm password','confirmation')+'<p id="signupMatch" class="auth-help" aria-live="polite"></p>'+signupButtons('Continue',false);}
    else if(d.step===2){title='Choose your target exams';desc='Select the exams you are preparing for.';fields='<div class="onboarding-search"><label class="field">Search exams<input id="signupSearch" type="search" placeholder="Search exams by name, SSC, RRB…" autocomplete="off"></label><button type="button" id="signupClear" aria-label="Clear search">×</button></div><div class="onboarding-search-meta"><span id="signupResults"></span><span id="signupSelected" aria-live="polite"></span></div><div id="signupExamGrid" class="onboarding-exams"></div>'+signupButtons('Continue',true,true);}
    else if(d.step===3){title='Set your daily goals';desc='Build a routine around your personal targets.';fields=targetSpecs.map(([key,label,min,max,inc])=>'<div class="onboarding-target"><div class="onboarding-row"><label for="onboard-'+key+'">'+label+'</label><output id="onboard-value-'+key+'" for="onboard-'+key+'">'+targetLabel(key,d.targets[key])+'</output></div><div class="onboarding-slider"><button type="button" data-adjust="'+key+'" data-delta="-1" aria-label="Decrease '+label+'">−</button><input type="range" id="onboard-'+key+'" min="'+min+'" max="'+max+'" step="'+inc+'" value="'+d.targets[key]+'" style="--fill:'+((d.targets[key]-min)/(max-min)*100)+'%" aria-valuetext="'+targetLabel(key,d.targets[key])+'"><button type="button" data-adjust="'+key+'" data-delta="1" aria-label="Increase '+label+'">+</button></div></div>').join('')+signupButtons('Review workspace',true,true);}
    else{title='Ready for your mission.';desc='Review your preferences before activating your workspace.';const byId=new Map(signupCatalog().map(e=>[e.id,e.label]));const summary=[['Name',d.name],['Email',d.email],['Exams',[...d.exams].map(e=>byId.get(e)||e).join(', ')||'Choose later'],...targetSpecs.map(([key,label])=>[label,targetLabel(key,d.targets[key])])];fields='<div class="onboarding-summary">'+summary.map(([label,val])=>'<div><span>'+escapeAuth(label)+'</span><strong>'+escapeAuth(val)+'</strong></div>').join('')+'</div><div class="onboarding-verify">Email verification may be required before your workspace is activated.</div>'+signupButtons('Create account');}
    $('authScreen').innerHTML=loginShell(title,desc,'<form id="signupForm">'+fields+'</form>','<span>Already have an account?</span><button type="button" data-auth-mode="login">Sign in</button>',d.step);
    bindAuthChrome();const form=$('signupForm');if(d.step===1){
      for(const key of ['name','email','password','confirmation'])form.elements[key].value=d[key];
      const update=()=>{
        for(const key of ['name','email','password','confirmation'])d[key]=form.elements[key].value;
        const p=d.password,n=+(p.length>=8)+(/[A-Z]/.test(p)?1:0)+(/\d/.test(p)?1:0)+(/[^a-zA-Z0-9]/.test(p)?1:0);
        form.querySelectorAll('.auth-strength i').forEach((el,i)=>el.classList.toggle('good',i<n));
        $('signupStrength').textContent=!p?'Use at least 8 characters. Longer, unique passwords are better.':n===4?'Strong password':n>=3?'Good password':n>=2?'Fair password — add length and variety':'Choose a longer, unique password';
        const mismatch=d.confirmation&&d.password!==d.confirmation;form.elements.confirmation.setCustomValidity(mismatch?'Passwords do not match.':'');$('signupMatch').textContent=mismatch?'Passwords do not match.':d.confirmation?'Passwords match.':'';
      };form.oninput=update;update();
    }else if(d.step===2){const field=$('signupSearch');field.value=d.query;field.oninput=()=>{d.query=field.value;renderSignupExams();};$('signupClear').onclick=()=>{d.query='';field.value='';renderSignupExams();field.focus();};renderSignupExams();}
    else if(d.step===3){
      const update=(key,value)=>{const spec=targetSpecs.find(s=>s[0]===key);d.targets[key]=Math.max(spec[2],Math.min(spec[3],value));const range=$('onboard-'+key),label=targetLabel(key,d.targets[key]);range.value=d.targets[key];range.style.setProperty('--fill',((d.targets[key]-spec[2])/(spec[3]-spec[2])*100)+'%');range.setAttribute('aria-valuetext',label);$('onboard-value-'+key).textContent=label;};
      targetSpecs.forEach(([key])=>{$('onboard-'+key).oninput=e=>update(key,Number(e.target.value));});
      form.querySelectorAll('[data-adjust]').forEach(b=>b.onclick=()=>update(b.dataset.adjust,d.targets[b.dataset.adjust]+Number(b.dataset.delta)));
    }
    if($('signupBack'))$('signupBack').onclick=()=>{if(!signupBusy){d.step--;renderSignup(true);}};
    if($('signupSkip'))$('signupSkip').onclick=()=>{if(d.step===2)d.exams.clear();if(d.step===3)d.targets=signupDefaults();d.step++;renderSignup(true);};
    form.onsubmit=e=>{e.preventDefault();if(signupBusy)return;if(d.step===1){for(const key of ['name','email','password','confirmation'])d[key]=form.elements[key].value;d.name=d.name.trim();d.email=d.email.trim();if(!d.name||!validEmail(d.email)||d.password.length<8||d.password!==d.confirmation){message('Enter a valid name, email and matching passwords of at least 8 characters.',true);return;}}if(d.step<4){d.step++;renderSignup(true);}else void finishSignup(form);};
    if(focus)$('authTitle')?.focus();
  }
  function renderSignupExams(){
    const d=signupDraft,query=d.query.trim().toLowerCase(),rows=signupCatalog().filter(e=>(e.id+' '+e.label+' '+e.group+' '+(e.id==='RRB JE'?'DMS':'')).toLowerCase().includes(query));
    $('signupResults').textContent=rows.length+' exam'+(rows.length===1?'':'s')+' found';$('signupSelected').textContent=d.exams.size+' selected';
    $('signupExamGrid').innerHTML=rows.length?rows.map(e=>'<button type="button" class="onboarding-exam '+(d.exams.has(e.id)?'selected':'')+'" data-onboard-exam="'+escapeAuth(e.id)+'" aria-pressed="'+d.exams.has(e.id)+'"><span class="onboarding-exam-check">'+(d.exams.has(e.id)?'✓':'＋')+'</span><small>'+escapeAuth(e.group)+'</small><strong>'+escapeAuth(e.label)+'</strong></button>').join(''):'<p class="onboarding-empty">No matching exams found. Try another search.</p>';
    $('signupExamGrid').querySelectorAll('[data-onboard-exam]').forEach(b=>b.onclick=()=>{const id=b.dataset.onboardExam;d.exams.has(id)?d.exams.delete(id):d.exams.add(id);b.classList.toggle('selected',d.exams.has(id));b.setAttribute('aria-pressed',String(d.exams.has(id)));b.querySelector('.onboarding-exam-check').textContent=d.exams.has(id)?'✓':'＋';$('signupSelected').textContent=d.exams.size+' selected';});
  }
  async function finishSignup(form){
    const d=signupDraft;if(!d||signupBusy||mode!=='signup')return;signupBusy=true;const button=form.querySelector('button[type=submit]');button.disabled=true;button.textContent='Creating account…';form.querySelectorAll('button').forEach(b=>b.disabled=true);
    try{
      const result=await client.auth.signUp({email:d.email,password:d.password,options:{emailRedirectTo:root(),data:{xampilot_onboarding:metadataFor(d)}}});
      if(result.error)throw result.error;
      d.password='';d.confirmation='';signupDraft=null;signupBusy=false;
      if(result.data.session&&result.data.user)await load(result.data.user);else authScreen('verify');
    }catch(err){if(mode==='signup'&&signupDraft===d){message(err.message||'Account creation failed. Please try again.',true);form.querySelectorAll('button').forEach(b=>b.disabled=false);button.textContent='Create account →';signupBusy=false;}}
  }
  async function submitAuth(e){
    e.preventDefault();if(!client)return;const form=e.currentTarget,formData=new FormData(form),button=form.querySelector('button[type=submit]'),action=mode;button.disabled=true;const email=String(formData.get('email')||'').trim(),password=String(formData.get('password')||'');
    try{let result;if(action==='reset'){result=await client.auth.resetPasswordForEmail(email,{redirectTo:root()});if(result.error)throw result.error;authScreen('login','If an account exists, a reset link has been requested. Check your email.');}
    else if(action==='recovery'){if(password!==String(formData.get('confirmation')||''))throw Error('Passwords do not match.');result=await client.auth.updateUser({password});if(result.error)throw result.error;recovery=false;form.reset();await load(result.data.user);hooks.toast('Password updated');}
    else{result=await client.auth.signInWithPassword({email,password});if(result.error)throw result.error;form.reset();if(result.data.user)await load(result.data.user);}}
    catch(err){message(err.message||'Authentication failed. Please try again.',true);}finally{if(button.isConnected)button.disabled=false;}
  }
  async function load(user){if(!user?.id||recovery||user.id===deletedId)return;if(loading&&account?.id===user.id)return;if(ready&&account?.id===user.id){account=user;header();return;}const ticket=++generation;loading=true;ready=false;pending=null;dirty=false;conflict=false;account=user;hooks.setState(hooks.blank());authScreen('loading');try{let q=await client.from('mission_workspaces').select('payload,revision').eq('user_id',user.id).maybeSingle();if(q.error)throw q.error;let data=q.data;if(!data){let ins=await client.from('mission_workspaces').insert({user_id:user.id,payload:initialWorkspace(user),revision:0});if(ins.error&&ins.error.code!=='23505')throw ins.error;q=await client.from('mission_workspaces').select('payload,revision').eq('user_id',user.id).single();if(q.error)throw q.error;data=q.data;}if(ticket!==generation)return;hooks.setState(hooks.validate(data.payload));revision=Number(data.revision);ready=true;show('authScreen',false);show('appShell',true);if(location.hash && !/^#[a-z]+$/.test(location.hash))history.replaceState({},'',root());header();hooks.render();void examPatterns().then(rows=>{if(ticket===generation)hooks.setExamPatterns?.(rows);}).catch(()=>{});}catch(err){if(ticket===generation){authScreen('setup','Could not load workspace: '+(err.message||'Database error')+'. Check configuration or try again.');}}finally{if(ticket===generation)loading=false;}}
  function clearAccount(){generation++;recovery=false;account=null;ready=false;loading=false;pending=null;conflict=false;dirty=false;revision=0;hooks.setState(hooks.blank());authScreen('login');}
  async function drain(){if(inflight)return inflight;if(!ready||!pending||conflict||!account)return;const ticket=generation,owner=account.id;inflight=(async()=>{while(pending&&ready&&!conflict&&ticket===generation){const snapshot=pending;pending=null;status('Saving…','warn');try{const result=await client.from('mission_workspaces').update({payload:snapshot,revision:revision+1}).eq('user_id',owner).eq('revision',revision).select('revision').maybeSingle();if(ticket!==generation)return;if(result.error)throw result.error;if(!result.data){conflict=true;pending=pending||snapshot;status('Conflict · export backup','error');hooks.toast('Another device saved first. Export your unsaved workspace, then reload the cloud version.');return;}revision=Number(result.data.revision);dirty=!!pending;status(dirty?'Saving…':'Cloud synced',dirty?'warn':'');}catch(err){if(ticket!==generation)return;pending=pending||snapshot;dirty=true;status('Sync failed · retry','error');hooks.toast('Cloud save failed. Your changes are still in this tab; retry or export a backup.');return;}}})().finally(()=>{inflight=null;});return inflight;}
  function save(value){if(!enabled||deleting)return false;if(!ready||!account){hooks.toast('Sign in before saving');return false;}pending=clone(value);dirty=true;status(conflict?'Conflict · export backup':'Saving…',conflict?'error':'warn');if(!conflict)void drain();return true;}
  async function retry(){if(conflict){hooks.toast('Conflict: export your workspace, then reload from cloud.');return;}await drain();if(!dirty)hooks.toast('Cloud data is up to date');}
  async function reload(){if(deleting)return;if(dirty&&!confirm('Discard unsynced in-memory changes and reload the cloud version? Export a backup first.'))return;await inflight;ready=false;pending=null;dirty=false;conflict=false;if(account)await load(account);}
  async function signOut(){if(deleting)return;await drain();if(dirty){hooks.toast('Unsaved changes remain. Export a backup and reload or retry before signing out.');return;}const result=await client.auth.signOut({scope:'local'});if(result.error){hooks.toast('Sign out encountered an error. Please retry.');return;}clearAccount();}
  function accountInfo(){return {enabled,ready,email:account?.email||'',userId:account?.id||null,generation,dirty,conflict};}
  async function start(adapter){hooks=adapter;if(!enabled){if(config.requireAuth)authScreen('setup','Set the Supabase project URL and publishable key. No private records are exposed.');else {show('authScreen',false);show('appShell',true);hooks.render();}return;}authScreen('loading');try{if(!window.supabase?.createClient){await new Promise((resolve,reject)=>{let script=document.createElement('script');script.src='vendor/supabase.js';script.async=true;script.onload=resolve;script.onerror=()=>reject(new Error('Unable to load Supabase SDK'));document.head.appendChild(script);});}client=window.supabase.createClient(config.supabaseUrl,config.supabasePublishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});client.auth.onAuthStateChange((event,session)=>{setTimeout(()=>{if(deleting&&deletedId&&event==='SIGNED_OUT'&&account?.id===deletedId)return;if(deletedId&&session?.user?.id===deletedId)return;if(event==='SIGNED_OUT'&&deletedId&&!account)return;if(event==='PASSWORD_RECOVERY'){recovery=true;account=session?.user||null;authScreen('recovery');}else if(event==='SIGNED_OUT'){clearAccount();}else if((event==='SIGNED_IN'||event==='INITIAL_SESSION')&&session?.user&&!recovery){void load(session.user);}else if(event==='INITIAL_SESSION'&&!session&&!recovery&&mode==='loading'){authScreen('login');}},0);});const res=await client.auth.getSession();if(res.error)throw res.error;if(!res.data.session&&!recovery)authScreen('login');else if(res.data.session&&!recovery&&!location.hash.includes('type=recovery'))await load(res.data.session.user);}catch(err){authScreen('setup',err.message||'Could not initialise Supabase');}window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});}
  async function compare(days,exam){if(!ready||!account)throw Error('Sign in to view comparisons.');const ticket=generation;await drain();if(ticket!==generation||!ready)throw Error('Account changed; reload comparisons.');if(dirty||conflict)throw Error('Sync your workspace first before viewing comparisons.');const r=await client.rpc('xampilot_compare',{p_days:days,p_exam:exam});if(r.error){if(r.error.code==='PGRST202'||r.error.code==='42883')throw Error('Community comparison is awaiting the administrator’s Supabase database update.');throw Error(r.error.message||'Unable to load comparisons.');}if(ticket!==generation)throw Error('Account changed.');return r.data;}

  function openDeleteProfile(){
    if(!ready||!account||deleting)return;
    if($('deleteProfileDialog'))return;
    const owner=account.id, email=account.email, ticket=generation;
    const dialog=document.createElement('dialog');
    dialog.id='deleteProfileDialog';dialog.setAttribute('aria-labelledby','deleteProfileTitle');
    dialog.innerHTML=`<form id="deleteProfileForm">
      <div class="dialog-head"><div><h2 id="deleteProfileTitle">Permanently delete profile?</h2></div></div>
      <p>This will delete your login, profile, study sessions, mock results, applications and all other saved workspace data. You will be signed out. This action cannot be undone.</p>
      <p><button type="button" class="btn small" data-action="export">Export backup first</button></p>
      <label class="field">Current password<input name="password" type="password" autocomplete="current-password" required></label>
      <label class="field">Type DELETE to confirm<input name="confirmation" autocomplete="off" spellcheck="false" pattern="DELETE" required></label>
      <p id="deleteProfileError" class="delete-profile-error" role="alert"></p>
      <div class="form-actions"><button type="button" class="btn" id="cancelDeleteProfile">Cancel</button><button type="submit" class="btn danger" id="confirmDeleteProfile" disabled>Delete permanently</button></div>
    </form>`;
    document.body.appendChild(dialog);
    const form=dialog.querySelector('form'), password=form.elements.password, confirmation=form.elements.confirmation, submit=$('confirmDeleteProfile'),cancel=$('cancelDeleteProfile'),error=$('deleteProfileError');
    const refresh=()=>{submit.disabled=deleting||!password.value||confirmation.value!=='DELETE';};
    form.addEventListener('input',refresh);
    cancel.onclick=()=>{if(!deleting)dialog.close();};
    dialog.addEventListener('cancel',e=>{if(deleting)e.preventDefault();});
    dialog.addEventListener('close',()=>{password.value='';dialog.remove();});
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      if(deleting||confirmation.value!=='DELETE'||!password.value)return;
      if(!ready||account?.id!==owner||generation!==ticket){error.textContent='Account changed. Close this dialog and try again.';return;}
      deleting=true;submit.disabled=true;cancel.disabled=true;confirmation.disabled=true;password.disabled=true;
      error.textContent='';submit.textContent='Verifying…';
      try{
        // Check the password with Supabase Auth. Never send it to any application database RPC.
        let secret=password.value;password.value='';
        const verified=await client.auth.signInWithPassword({email,password:secret});secret='';
        if(verified.error)throw Error('Password verification failed. Please check your password and try again.');
        if(verified.data.user?.id!==owner||account?.id!==owner||generation!==ticket||!ready)throw Error('Account changed. No account was deleted.');
        await inflight;
        if(account?.id!==owner||generation!==ticket||!ready)throw Error('Account changed. No account was deleted.');
        submit.textContent='Deleting…';
        const result=await client.rpc('xampilot_delete_own_account',{p_expected_user_id:owner,p_confirmation:'DELETE'});
        if(result.error){
          if(['PGRST202','42883'].includes(result.error.code))throw Error('Account deletion is awaiting the administrator’s Supabase database update. No data was deleted.');
          throw Error(result.error.message||'Unable to complete account deletion.');
        }
        if(result.data!==true)throw Error('Deletion could not be confirmed. Please contact the administrator before retrying.');
        deletedId=owner;
        if(account?.id!==owner||generation!==ticket){if(dialog.isConnected)dialog.close();return;}
        pending=null;dirty=false;conflict=false;dialog.close();
        try{const r=await client.auth.signOut({scope:'local'});if(r.error)throw r.error;}catch{
          // Only remove this app's Supabase session key, not any backup or unrelated data.
          try{const ref=new URL(config.supabaseUrl).hostname.split('.')[0];localStorage.removeItem('sb-'+ref+'-auth-token');}catch{}
        }
        clearAccount();
        authScreen('login','Your XamPilot account has been deleted.');
      }catch(err){
        if(dialog.isConnected)error.textContent=err.message||'Deletion could not be confirmed. Please check your connection before retrying.';
      }finally{
        deleting=false;
        if(dialog.isConnected){password.disabled=false;confirmation.disabled=false;cancel.disabled=false;submit.textContent='Delete permanently';refresh();password.focus();}
      }
    });
    dialog.showModal();password.focus();
  }
  async function examPatterns(){if(!ready||!account)throw Error('Sign in first.');const ticket=generation;const r=await client.from('exam_patterns').select('*').order('sort_order',{ascending:true});if(r.error)throw r.error;if(ticket!==generation||!ready)throw Error('Account changed.');return r.data;}
  async function generateRoutine(snapshot){
    if(!ready||!account)throw Error('Sign in first.');
    const ticket=generation,owner=account.id;
    const {data,error}=await client.auth.getSession();
    if(error||!data.session?.access_token||data.session.user.id!==owner||ticket!==generation||!ready)throw Error('Session changed. Sign in again.');
    const res=await fetch('/api/ai-routine',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+data.session.access_token},body:JSON.stringify(snapshot)});
    if(ticket!==generation||!ready)throw Error('Account changed.');
    let result;try{result=await res.json();}catch{throw Error('The AI service is not deployed or is temporarily unavailable.');}
    if(!res.ok)throw Error(result.error||'AI generation failed.');
    return result;
  }
  function resourceSession(){if(!ready||!account)throw Error('Sign in first.');const ticket=generation,id=account.id;return {id,check(){if(!ready||ticket!==generation||account?.id!==id)throw Error('Account changed. Sign in again.');}};}
  function resourceError(err){if(['PGRST202','42P01','42883','PGRST205'].includes(err?.code))return Error('The shared resource database is awaiting administrator setup.');return err||Error('Resource request failed.');}
  async function listResources(query){const session=resourceSession();const [rows,role]=await Promise.all([client.rpc('xampilot_list_resources',query),client.rpc('xampilot_is_resource_admin')]);session.check();if(rows.error)throw resourceError(rows.error);if(role.error)throw resourceError(role.error);return {rows:rows.data,admin:role.data===true};}
  async function setResourceProgress(id,progress){const session=resourceSession();const r=await client.from('xampilot_resource_progress').upsert({user_id:session.id,resource_id:id,bookmarked:progress.bookmarked===true,reading_status:progress.reading_status},{onConflict:'user_id,resource_id'});session.check();if(r.error)throw resourceError(r.error);}
  async function saveResource(id,payload){const session=resourceSession();const role=await client.rpc('xampilot_is_resource_admin');session.check();if(role.error||role.data!==true)throw Error('Only resource administrators can publish or edit shared resources.');const q=client.from('xampilot_resources');const r=await (id?q.update(payload).eq('id',id):q.insert(payload)).select('id').single();session.check();if(r.error)throw resourceError(r.error);}
  // Optional administration RPCs fail closed until the dedicated database migration is installed.
  async function roadmapStatus(){const session=resourceSession();const r=await client.rpc('xampilot_roadmap_status');session.check();if(r.error)throw r.error;return r.data;}
  async function saveRoadConfig(config){const session=resourceSession();const r=await client.rpc('xampilot_roadmap_save_config',{p_config:config});session.check();if(r.error)throw r.error;}
  async function saveRoadPattern(id,pattern){const session=resourceSession();const r=await client.rpc('xampilot_roadmap_save_pattern',{p_id:id,p_pattern:pattern});session.check();if(r.error)throw r.error;}
  window.MissionCloud={enabled,configured,start,save,retry,reload,signOut,accountInfo,header,compare,openDeleteProfile,examPatterns,generateRoutine,listResources,setResourceProgress,saveResource,roadmapStatus,saveRoadConfig,saveRoadPattern};
})();
