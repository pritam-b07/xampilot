const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const root=path.join(__dirname,'..');
function setup(enable=false){
const stub={addEventListener(){},classList:{add(){},remove(){},toggle(){}},style:{},dataset:{},querySelector(){return{disabled:false}},showModal(){},close(){},setAttribute(){}};
const nodes={},handlers={},calls={resources:0};const ctx={console,Date,Math,Number,JSON,Array,Object,Set,Map,URL,TextDecoder,Uint8Array,DataView,Blob,Response,DecompressionStream,localStorage:{getItem:()=>null,setItem(){}},document:{getElementById:id=>nodes[id]??(nodes[id]={...stub,dataset:{}}),addEventListener(){}},window:{addEventListener:(name,fn)=>{handlers[name]=fn},scrollTo(){},MissionCloud:{start(){},accountInfo(){return{}},listResources(){calls.resources++;return Promise.resolve({rows:[]})},enabled:false}},location:{hash:'#resources'},requestAnimationFrame(){},setTimeout:()=>0,clearTimeout(){}};
ctx.globalThis=ctx;vm.createContext(ctx);for(const file of ['exam-patterns.js','mission.js']){let src=fs.readFileSync(path.join(root,file),'utf8');if(enable&&file==='mission.js')src=src.replace('const RESOURCES_ENABLED=false;','const RESOURCES_ENABLED=true;');vm.runInContext(src,ctx);}
return {run:v=>vm.runInContext(v,ctx),ctx,nodes,handlers,calls};
}
const disabled=setup();
assert.equal(disabled.run('RESOURCES_ENABLED'),false);
assert.equal(disabled.run('view'),'overview');assert.equal(disabled.ctx.location.hash,'overview');
assert.equal(disabled.run("pages.some(p=>p[0]==='resources')"),false);
disabled.run("setPage('resources')");assert.equal(disabled.run('view'),'overview');assert.equal(disabled.ctx.location.hash,'overview');
disabled.ctx.location.hash='#resources';disabled.handlers.hashchange();assert.equal(disabled.ctx.location.hash,'overview');assert.equal(disabled.calls.resources,0);
assert(!disabled.nodes.nav.innerHTML.includes('data-page="resources"'));
const {run}=setup(true);
assert.equal(run('view'),'resources');
assert(run("pages.some(p=>p[0]==='resources')"));assert(run("studyPage().includes('CBAT practice')"));
assert(run("resourcePage().includes('Daily Important News')"));assert(run("resourcePage().includes('Current Affairs')"));assert(run("resourcePage().includes('PYQ Library')"));assert.equal(run('resourcePayload().p_category'),'updates');run("chooseResourceCategory('pyq')");assert.equal(run('resourcePayload().p_exams.length'),0);assert(run("resourcePage().includes('Question papers')"));assert(!run("resourcePage().includes('data-resource-category=\"news\"')"));run("chooseResourceCategory('pyq:paper')");assert.equal(run('resourcePayload().p_category'),'pyq:paper');run("chooseResourceCategory('updates')");assert.equal(run('resourceFilter.exam'),'preferred');
run("state.profile.preferredExams=['RRB JE / DMS','SSC CGL'];resourceFilter.page=2");
assert.deepEqual(JSON.parse(JSON.stringify(run('resourcePayload().p_exams'))),['RRB JE','SSC CGL']);assert.equal(run('resourcePayload().p_offset'),40);assert.equal(run('resourcePayload().p_limit'),21);
run("resourceFilter.exam='all';resourceFilter.mode='saved';resourceFilter.category='pyq';resourceFilter.year='2026';resourceFilter.subject='Mathematics'");
assert.equal(run('resourcePayload().p_year'),2026);assert.equal(run('resourcePayload().p_mode'),'saved');assert.equal(run('resourcePayload().p_subject'),'Mathematics');
assert.equal(run("safeResourceUrl('javascript:alert(1)')"),'');assert.equal(run("safeResourceUrl('https://user:pass@example.com/')"),'');
const row=run("resourceRow({id:'test',category:'pyq',title:'<script>test</script>',summary:'<b>unsafe</b>',source_url:'javascript:alert(1)',source_name:'Official',exam_tags:[],published:true,bookmarked:false,reading_status:'unread',kind:'archive'})");
assert(!row.includes('<script>'));assert(!row.includes('javascript:'));assert(row.includes('&lt;script&gt;'));assert(row.includes('Official archive'));assert(row.includes('Bookmark'));assert(!row.includes('data-resource-edit'));
run('resourceAdmin=true;resourceFilter.mode="manage"');assert(run("resourceRow({id:'test',published:false,category:'news',title:'Draft',source_name:'Official'}).includes('data-resource-edit')"));
run('resetResourceSession()');assert.equal(run('resourceAdmin'),false);assert.equal(run('resourceRows.length'),0);
const sql=fs.readFileSync(path.join(root,'supabase/migrations/202701020007_xampilot_resources.sql'),'utf8');
assert(sql.includes('alter table public.xampilot_resources enable row level security'));assert(sql.includes('alter table public.xampilot_resource_progress enable row level security'));assert(sql.includes('security invoker'));assert(sql.includes('published or (select public.xampilot_is_resource_admin())'));assert(sql.includes('using ((select auth.uid())=user_id)'));assert(sql.includes('revoke all on public.xampilot_resource_admins from public, anon, authenticated'));
console.log('Resource navigation, CBAT access, preferred exam filtering, pagination, escaped content, private role reset and migration policy definitions passed.');
