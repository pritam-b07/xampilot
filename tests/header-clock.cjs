const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../mission.js'),'utf8');
const header=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const clock=source.slice(source.indexOf('const dateFormatter='),source.indexOf('// Durations are presented'));
const nodes={today:{},clockTime:{}},events={},intervals=[];
let now=new Date(2027,0,2,23,59,59);
class FakeDate extends Date { constructor(...args){super(...(args.length?args:[now.getTime()]));} }
const context=vm.createContext({Date:FakeDate,Intl,$:id=>nodes[id],localDate:d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),window:{setInterval(fn,ms){intervals.push({fn,ms});}},document:{hidden:false,addEventListener(name,fn){events[name]=fn;}}});
vm.runInContext(clock+'\nstartHeaderClock();',context);
assert.equal(nodes.today.dateTime,'2027-01-02');assert.equal(nodes.clockTime.textContent,'23:59:59');
assert.equal(intervals.length,1);assert.equal(intervals[0].ms,1000);
now=new Date(2027,0,3,0,0,0);intervals[0].fn();
assert.equal(nodes.today.dateTime,'2027-01-03');assert.equal(nodes.clockTime.textContent,'00:00:00');
context.document.hidden=true;now=new Date(2027,0,3,8,12,3);intervals[0].fn();
assert.equal(nodes.clockTime.textContent,'00:00:00');
context.document.hidden=false;events.visibilitychange();assert.equal(nodes.clockTime.textContent,'08:12:03');
assert(header.includes('<time id="today"></time><time id="clockTime"></time>'));
console.log('Header clock updates once per second, rolls over at local midnight, and refreshes when tab becomes visible.');
