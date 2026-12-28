'use strict';
/* Data, saving, schedule and drafts */
var APP='benchwork',VERSION='1.1',db,S={set:null,ses:{},res:{},own:{},ideas:[]};
function openDB(){return new Promise(function(ok,no){
  var r=indexedDB.open(APP,1);
  r.onupgradeneeded=function(){r.result.createObjectStore('items',{keyPath:'id'})};
  r.onsuccess=function(){db=r.result;ok(db)};r.onerror=function(){no(r.error)};
})}
function tx(mode,fn){return new Promise(function(ok,no){
  var t=db.transaction('items',mode),q=fn(t.objectStore('items'));
  t.oncomplete=function(){ok(q&&q.result)};t.onerror=t.onabort=function(){no(t.error)};
})}
function putRaw(x){return tx('readwrite',function(s){return s.put(x)})}
function save(x){x.t=Date.now();return putRaw(JSON.parse(JSON.stringify(x))).catch(function(){if(window.toast)toast('Not saved. Your phone may be out of space.')})}
function allItems(){return tx('readonly',function(s){return s.getAll()})}
function delItem(id){return tx('readwrite',function(s){return s.delete(id)})}
function clearAll(){return tx('readwrite',function(s){return s.clear()})}

function plainObj(x){return !!x&&typeof x==='object'&&!Array.isArray(x)}
function flat(x,max){return plainObj(x)&&Object.keys(x).length<400&&Object.keys(x).every(function(k){var v=x[k];return (typeof v==='string'&&v.length<=max)||(typeof v==='number'&&isFinite(v))||typeof v==='boolean'})}
function isDay(v){return v===''||(typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&!isNaN(new Date(v+'T12:00:00')))}
function valid(x){
  if(!plainObj(x)||typeof x.id!=='string'||!x.id||x.id.length>200||typeof x.t!=='number')return false;
  if(x.type==='set')return x.id==='settings'&&Array.isArray(x.days)&&x.days.length>0&&x.days.length<8&&x.days.every(function(d){return d===(d|0)&&d>=0&&d<7})&&(x.per===1||x.per===2)&&isDay(x.until);
  if(x.type==='ses')return x.id==='ses:'+x.pid+':'+x.sid&&x.step===(x.step|0)&&x.step>=0&&x.step<200&&typeof x.secs==='number'&&x.secs>=0&&x.secs<1e7&&typeof x.done==='string'&&(x.done===''||!isNaN(Date.parse(x.done)))&&flat(x.ticks,20)&&flat(x.quiz,20)&&typeof x.note==='string'&&x.note.length<5000&&['','yes','again'].indexOf(x.know)>=0;
  if(x.type==='res')return x.id==='res:'+x.pid&&flat(x.v,500);
  if(x.type==='own')return x.id==='own:'+x.pid&&flat(x.v,3000)&&flat(x.edits,30000);
  if(x.type==='idea')return x.id.indexOf('idea:')===0&&typeof x.title==='string'&&x.title.length<200&&typeof x.note==='string'&&x.note.length<3000;
  return false;
}
function place(x){
  if(x.type==='set')S.set=x;else if(x.type==='ses')S.ses[x.pid+':'+x.sid]=x;
  else if(x.type==='res')S.res[x.pid]=x;else if(x.type==='own')S.own[x.pid]=x;else if(x.type==='idea')S.ideas.push(x);
}
async function loadAll(){
  S={set:null,ses:{},res:{},own:{},ideas:[]};
  (await allItems()).forEach(function(x){if(valid(x))place(x)});
  S.ideas.sort(function(a,b){return a.id<b.id?-1:1});
  if(!S.set)S.set={id:'settings',type:'set',days:[1,3,5,6],per:1,until:'',t:0};
}
async function makeBackup(){return JSON.stringify({app:APP,format:1,made:new Date().toISOString(),items:await allItems()})}
async function restoreBackup(text){
  var b;try{b=JSON.parse(text)}catch(e){throw new Error('That file is not a backup.')}
  if(!b||b.app!==APP||!Array.isArray(b.items))throw new Error('That file is not a backup from this app.');
  var have={},n=0;(await allItems()).forEach(function(x){have['$'+x.id]=x.t||0});
  for(var x of b.items)if(valid(x)&&!(have['$'+x.id]>=x.t)){await putRaw(x);have['$'+x.id]=x.t;n++}
  await loadAll();return n;
}

/* Projects and sessions */
var P=window.PROJECTS[0];
function ses(sid){var k=P.id+':'+sid;return S.ses[k]||(S.ses[k]={id:'ses:'+k,type:'ses',pid:P.id,sid:sid,step:0,secs:0,done:'',ticks:{},quiz:{},note:'',know:'',t:0})}
function res(){return (S.res[P.id]||(S.res[P.id]={id:'res:'+P.id,type:'res',pid:P.id,v:{},t:0}))}
function own(){return (S.own[P.id]||(S.own[P.id]={id:'own:'+P.id,type:'own',pid:P.id,v:{},edits:{},t:0}))}
function setRes(k,v){res().v[k]=v;return save(res())}
function nDone(){return P.sessions.filter(function(s){return ses(s.id).done}).length}
function nextSession(){return P.sessions.find(function(s){return !ses(s.id).done})}
function minsLogged(){return Math.round(P.sessions.reduce(function(a,s){return a+ses(s.id).secs},0)/60)}

/* Schedule: always counted from today, so nothing is ever late */
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function schedule(now){
  now=now||new Date();var d=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12),today=iso(d),out={},cap,guard=0;
  var usedToday=P.sessions.filter(function(s){var r=ses(s.id);return r.done&&iso(new Date(r.done))===today}).length;
  if(S.set.until&&S.set.until>=today){d=new Date(S.set.until+'T12:00:00');d.setDate(d.getDate()+1);usedToday=0}
  cap=S.set.days.indexOf(d.getDay())>=0?S.set.per-usedToday:0;
  function forward(){do{d.setDate(d.getDate()+1);guard++}while(S.set.days.indexOf(d.getDay())<0&&guard<4000);cap=S.set.per}
  P.sessions.forEach(function(s){
    if(ses(s.id).done)return;
    var need=s.min>=100?2:1;
    if(cap<=0)forward();
    out[s.id]=iso(d);
    while(need>0){if(cap<=0)forward();var use=Math.min(cap,need);cap-=use;need-=use}
    out.end=iso(d);
  });
  return out;
}
var DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
function nice(day,now){
  var d=new Date(day+'T12:00:00'),t=now||new Date(),a=iso(t),b=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1,12);
  if(day===a)return 'today';if(day===iso(b))return 'tomorrow';
  return DAYS[d.getDay()]+' '+d.getDate()+' '+MONTHS[d.getMonth()];
}

/* Detector results for whichever threshold was chosen */
function isTest(r){return /big/.test(r[0])||r[3]===99||r[3]===100}
function verdict(r,T){return Math.max(r[1],r[2])<T?'no race fault':r[1]>r[2]?'outer':'inner'}
function testResults(T){
  var t={},cols={};window.PLOTS.scores.filter(isTest).forEach(function(r){var v=verdict(r,T);cols[v]=1;t[r[0]]=t[r[0]]||{};t[r[0]][v]=(t[r[0]][v]||0)+1});
  function g(n,v){return (t[n]&&t[n][v])||0}
  return {t:t,cols:Object.keys(cols).sort(),hitOuter:g('outer big','outer'),hitInner:g('inner big','inner'),falseH:g('healthy','outer')+g('healthy','inner'),missBall:g('ball big','no race fault')};
}
function crosstab(T){
  var r=testResults(T),names=['ball big','healthy','inner big','outer big'];
  return 'verdict  '+r.cols.map(function(c){return '  '+c}).join('')+'\nname\n'+names.map(function(n){return n.padEnd(9)+r.cols.map(function(c){return '  '+String((r.t[n]||{})[c]||0).padStart(c.length)}).join('')}).join('\n');
}
function chosenT(){var v=res().v.threshold;return typeof v==='number'?v:null}

/* Drafts built only from results that have been entered */
function drafts(){
  var v=res().v,w=own().v,miss=[];
  function has(k,where){if(v[k]===undefined||v[k]===''){if(miss.indexOf(where)<0)miss.push(where);return false}return true}
  function say(k,label){var t=(w[k]||'').trim();if(!t&&miss.indexOf(label)<0)miss.push(label);return t}
  function num(x){return String(Math.round(x*1000)/1000)}
  function off(a,b){return num(Math.round(Math.abs(a-b)/b*1000)/10)}
  function hz(x){return (Math.round(x*10)/10).toFixed(1)}
  var out={},early=P.sessions.slice(0,14).some(function(s){return !ses(s.id).done});
  function start(){miss=early?['Your finished detector. Use this after session 14, because it describes the whole project.']:[]}
  function end(id,text){out[id]={text:text.replace(/\n{3,}/g,'\n\n').trim()+'\n',miss:miss.slice()}}
  var link=v.repoLink||'',o1,i1,det;
  function outerLine(){return has('predOuter','Session 2: your calculated knock rate')&has('envOuter','Session 10: the frequency you found')}
  function innerLine(){return has('predInner','Session 11: your inner race prediction')&has('envInner','Session 11: the inner race frequency you found')}
  function detLine(){return has('hitOuter','Session 13: your test results')&has('hitInner','Session 13: your test results')&has('falseH','Session 13: your test results')&has('missBall','Session 13: your test results')}

  start();o1=outerLine();i1=innerLine();det=detLine();
  var why=say('why','Your own words: why you picked this'),sur=say('surprise','Your own words: what surprised you');
  var ml=has('mlNew','Session 14: the score on new bearings');
  end('readme','# Bearing fault detector\n\nThis project finds damage inside a motor bearing from a vibration recording. A damaged bearing knocks every time a ball rolls over the damage, and the shape of the bearing tells you how often that should happen.\n\n'
   +(o1?'I calculated that damage on the outer race should knock '+hz(v.predOuter)+' times a second. In a real recording I found it at '+hz(v.envOuter)+', a difference of '+off(v.envOuter,v.predOuter)+'%.\n\n':'')
   +'![Vibration rhythm of a healthy and a damaged bearing](images/envelope_spectrum.png)\n\n'
   +(why?why+'\n\n':'')
   +(o1||i1||det?'## Results\n\n':'')
   +(o1||i1?'| Damage | Calculated | Found |\n|---|---|---|\n'+(o1?'| Outer race | '+hz(v.predOuter)+' Hz | '+hz(v.envOuter)+' Hz |\n':'')+(i1?'| Inner race | '+hz(v.predInner)+' Hz | '+hz(v.envInner)+' Hz |\n':'')+'\n':'')
   +(det?'I set the detector\'s rule on bearings with small damage, then tested it on different bearings with bigger damage. Each sample is one second long.\n\n| Test samples | Result |\n|---|---|\n| Outer race damage | '+v.hitOuter+' of 40 found |\n| Inner race damage | '+v.hitInner+' of 40 found |\n| Healthy | '+v.falseH+' of 20 false alarms |\n| Ball damage | '+v.missBall+' of 40 missed |\n\n':'')
   +'## How it works\n\n1. Load the recordings and bring them to the same sampling rate.\n2. Calculate the knock rate for each part of the bearing from its measurements and the motor speed.\n3. Keep only the frequencies where the metal rings, and trace the outline of the ringing.\n4. Measure how often the outline repeats, and compare that with the calculated rates.\n5. Score how far the matching spike stands above its surroundings.\n\n'
   +'A normal spectrum hides the knock, because the energy sits at the high frequency where the metal rings:\n\n![The plain spectrum shows almost nothing at the knock rate](images/plain_spectrum.png)\n\n'
   +'## A trap in the data\n\nThe healthy recordings were sampled at 48,000 measurements a second, and the damaged ones I used were sampled at 12,000. Treating them the same makes every healthy frequency four times too low. I spotted it because a ten-second test seemed to last 40 seconds.\n\n'
   +(ml?'## Why I didn\'t rely on machine learning\n\nI trained a small decision tree on strength and spikiness alone. It scored 100% when I held back random samples from the same recordings, and '+Math.round(v.mlNew*100)+'% on new bearings. It had learned how loud each recording was. My rule uses the bearing\'s geometry instead.\n\n':'')
   +(sur?'## What surprised me\n\n'+sur+'\n\n':'')
   +'## Limits\n\n- It doesn\'t find ball damage reliably.\n- The damage was cut into the bearings on purpose. Natural wear is messier.\n- All the recordings come from one test rig, and the healthy ones look like the same bearing at four loads.\n\n'
   +'## Run it yourself\n\nOpen `bearing_faults.ipynb` in Google Colab and choose Runtime, then Run all. It downloads the recordings for you.\n\n'
   +'## Data and help\n\nThe recordings come from the [Case Western Reserve University Bearing Data Center](https://engineering.case.edu/bearingdatacenter). I followed a guided learning plan made with AI, and I typed, ran and checked the code myself.');

  start();o1=outerLine();i1=innerLine();det=detLine();ml=has('mlNew','Session 14: the score on new bearings');
  var rh=has('rmsH','Session 7: healthy RMS')&has('rmsO','Session 7: damaged RMS');
  var hard=say('hard','Your own words: the hardest part');
  end('report','Finding bearing damage from vibration recordings\n'+((w.name||'').trim()?w.name.trim()+'\n':'')+'\n1. Problem\nWRITE: Why does a failed bearing matter to a factory, and what did you set out to do? 3 or 4 sentences.\n\n'
   +'2. Data\nThe recordings come from the Case Western Reserve University Bearing Data Center. An accelerometer on a 2 horsepower motor measured vibration with healthy bearings and with bearings damaged on purpose. I used 28 recordings at four motor loads, cut into 275 one-second samples. The healthy recordings were sampled at 48,000 Hz and the damaged ones at 12,000 Hz, so I reduced the healthy ones to match.\nWRITE: How did you notice the difference?\n\n'
   +'3. Method\nFor a bearing with N balls of diameter d on a circle of diameter D, turning at f turns per second:\nOuter race rate = (N / 2) x f x (1 - d / D)\nInner race rate = (N / 2) x f x (1 + d / D)\nHere N = 9, d = 0.3126 in and D = 1.537 in.\nI kept 2,000 to 5,000 Hz, traced the envelope and calculated its spectrum. The knock score is the height of the spike at the calculated rate divided by the median height from 20 to 400 Hz.\nWRITE: In your own words, why does the plain spectrum hide the knock?\n\n'
   +'4. Results\n'
   +(rh?'The outer race damage raised the RMS vibration from '+num(v.rmsH)+' g to '+num(v.rmsO)+' g.\n':'')
   +(o1?'Outer race: calculated '+hz(v.predOuter)+' Hz, found '+hz(v.envOuter)+' Hz.\n':'')+(i1?'Inner race: calculated '+hz(v.predInner)+' Hz, found '+hz(v.envInner)+' Hz.\n':'')
   +(det?'On bearings that were not used to set the rule: '+v.hitOuter+' of 40 outer race samples and '+v.hitInner+' of 40 inner race samples found, '+v.falseH+' of 20 false alarms on healthy samples, and '+v.missBall+' of 40 ball damage samples missed.\n':'')
   +(ml?'A decision tree using only strength and spikiness scored 100% on a random split and '+Math.round(v.mlNew*100)+'% on new bearings.\n':'')
   +'ADD: your envelope spectrum plot with a caption.\nWRITE: What does each result mean?\n\n'
   +'5. Limits\nThe damage was made on purpose, every recording comes from one test rig, and ball damage was not found reliably.\n'+(hard?hard+'\n':'')+'WRITE: What would you need before trusting this in a factory?\n\n6. Next step\nWRITE: One real thing you will try, such as measuring a fan with a borrowed sensor.\n\nReference\nCase Western Reserve University Bearing Data Center, https://engineering.case.edu/bearingdatacenter'+(link?'\nCode: '+link:''));

  start();o1=outerLine();det=detLine();if(!link)miss.push('Session 1: your repo\'s web address');
  end('linkedin','Name\nBearing fault detector\n\nDescription\nI wrote Python code that finds damage in motor bearings from vibration recordings. '
   +(o1?'I calculated how often a damaged outer race should knock ('+hz(v.predOuter)+' Hz) and found it in real data at '+hz(v.envOuter)+' Hz using envelope analysis. ':'')
   +(det?'On bearings the code had not met, it found '+(v.hitOuter+v.hitInner)+' of 80 samples with race damage, with '+v.falseH+' false alarms in 20 healthy samples. It does not reliably find ball damage, and the report explains why. ':'')
   +'The recordings are public data from Case Western Reserve University.\n\nSkills\nPython, vibration analysis, signal processing'+(link?'\n\nLink\n'+link:''));

  start();o1=outerLine();sur=say('surprise','Your own words: what surprised you');if(!link)miss.push('Session 1: your repo\'s web address');
  end('post','You can tell which part of a bearing is damaged without opening the machine.\n\nEach time a ball rolls over a pit, the metal gets a tiny knock. The size of the bearing and the speed of the motor tell you how often that should happen.\n\n'
   +(o1?'I calculated '+hz(v.predOuter)+' knocks a second for one damaged bearing. Then I looked for it in a real vibration recording and found '+hz(v.envOuter)+'.\n\n':'')
   +'The first plot I tried showed nothing. The knock hides inside a much faster ringing, so I had to learn a method called envelope analysis to bring it out.\n\n'+(sur?sur+'\n\n':'')
   +(typeof v.hitOuter==='number'&&typeof v.hitInner==='number'&&v.hitOuter+v.hitInner<64?'It still misses some damage on the two rings and doesn\'t find damage on the balls':'It finds damage on the two rings but not on the balls')+', and I explain that in the write-up. The recordings are public data from Case Western Reserve University.'+(link?'\n\nCode and report: '+link:''));

  start();o1=outerLine();det=detLine();ml=has('mlNew','Session 14: the score on new bearings');
  end('cv','Bearing fault detector (personal project, Python)'+(link?'\n'+link:'')+'\n'
   +(o1?'- Located outer race damage in motor vibration recordings by envelope analysis, within '+off(v.envOuter,v.predOuter)+'% of the frequency calculated from the bearing\'s geometry.\n':'')
   +(det?'- Tested the detector on bearings it had not met: found '+(v.hitOuter+v.hitInner)+' of 80 race damage samples, with '+v.falseH+' false alarms in 20 healthy samples, and documented that it misses ball damage.\n':'')
   +(ml?'- Showed that a decision tree scoring 100% on a random split fell to '+Math.round(v.mlNew*100)+'% on new bearings because of data leakage.\n':''));

  start();o1=outerLine();if(!link)miss.push('Session 1: your repo\'s web address');
  var sn=(w.lecturer||'').trim(),tp=(w.topic||'').trim(),nm=(w.name||'').trim();
  if(!sn)miss.push('The lecturer\'s name');if(!tp)miss.push('What they work on');if(!nm)miss.push('Your name');
  end('lecturer','Good morning'+(sn?' '+sn:'')+',\n\nI\'m a third-year mechanical engineering student. I\'ve just finished a project that finds damage in motor bearings from vibration recordings. '
   +(o1?'I calculated the frequency the damage should produce and found it in real data to within '+off(v.envOuter,v.predOuter)+'%. ':'')
   +(link?'The code and a two-page report are here: '+link:'')+'\n\n'+(tp?'I\'m writing to you because of your work on '+tp+'. ':'')+'Could I have 15 minutes of your time for feedback on it? I\'d also like to test the method on a real machine, and I\'d be glad to help with any project in your lab.\n\nThank you,'+(nm?'\n'+nm:''));
  miss=[];if(!sn)miss.push('The lecturer\'s name');if(!tp)miss.push('What they work on');if(!nm)miss.push('Your name');
  end('early','Good morning'+(sn?' '+sn:'')+',\n\nI\'m a third-year mechanical engineering student. I\'m working on a project that finds damage in motor bearings from public vibration recordings, using Python.\n\n'+(tp?'I\'m writing to you because of your work on '+tp+'. ':'')+'Could I help with a project in your lab, even with small tasks? I can give about four hours a week. I\'d also be grateful for any advice on what to learn next.\n\nThank you,'+(nm?'\n'+nm:''));
  return out;
}
