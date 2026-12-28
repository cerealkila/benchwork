'use strict';
var main=document.getElementById('main'),tabs=document.getElementById('tabs'),live=null,offline=false,armed='';
function $(q,r){return (r||document).querySelector(q)}
function $$(q,r){return Array.prototype.slice.call((r||document).querySelectorAll(q))}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fmt(s){return esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>')}
function paras(b){return (b||[]).map(function(p){return '<p>'+fmt(p)+'</p>'}).join('')}
var tt;function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on')},3200)}
function hours(m){if(m<60)return m+' minutes';var h=Math.floor(m/60),r=m%60;return h+(h===1?' hour':' hours')+(r?' '+r+' min':'')}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function idx(sid){return P.sessions.findIndex(function(s){return s.id===sid})}

/* Moving around */
function route(){return location.hash.replace(/^#\/?/,'').split('/')}
function go(h){if(location.hash==='#/'+h)render();else location.hash='#/'+h}
var TABS=[['','Today'],['plan','Plan'],['show','Show it'],['help','Help']];
function render(){
  if(live){live.stop();live=null}
  armed='';
  var r=route(),v=r[0]||'';
  if(v!=='s')timerStop();
  document.body.classList.toggle('session',v==='s');
  tabs.hidden=v==='s';
  tabs.innerHTML=TABS.map(function(t){var on=v===t[0]||(v==='doc'&&t[0]==='show')||(v==='cards'&&t[0]==='show')||(v==='settings'&&t[0]==='plan')||(v==='done'&&t[0]==='');return '<a href="#/'+t[0]+'"'+(on?' aria-current="page"':'')+'>'+t[1]+'</a>'}).join('');
  if(v==='plan')plan();else if(v==='show')show();else if(v==='doc')doc(r[1]);else if(v==='cards')cards();else if(v==='help')help();
  else if(v==='settings')settings();else if(v==='s'&&idx(r[1])>=0)session(r[1]);else if(v==='done'&&idx(r[1])>=0)done(r[1]);else today();
  window.scrollTo(0,0);
}

/* Today */
function heroPlace(w,H){return {x:w-114,y:206,R:124,top:H-62,sh:62}}
function today(){
  var n=nDone(),T=P.sessions.length,s=nextSession(),plan=schedule(),m=minsLogged();
  var h='<section class="hero"><canvas id="hero" role="img" aria-label="A ball bearing. '+n+' of '+T+' sessions are filled in. Drag to turn it."></canvas><div class="say"><h1>'+esc(P.title)+'</h1><p>'+(n?n+' of '+T+' sessions done. '+cap(hours(m))+' of work.':'The balls fill with blue as you finish sessions. Drag it to turn it.')+'</p></div></section>';
  if(s){
    var r=ses(s.id),i=idx(s.id);
    h+='<section class="next"><p class="when">'+(S.set.until&&S.set.until>=iso(new Date())?'On a break until '+nice(S.set.until):'Session '+(i+1)+', planned for '+nice(plan[s.id]))+'</p><h2>'+esc(s.title)+'</h2><p>'+esc(s.goal)+' About '+hours(s.min)+'.</p><a class="btn" href="#/s/'+s.id+'">'+(r.step||r.secs>30?'Carry on from step '+(r.step+1):'Start session '+(i+1))+'</a></section>';
    var up=P.sessions.filter(function(x){return !ses(x.id).done}).slice(1,4);
    if(up.length)h+='<section class="block"><h2>Coming up</h2><ul class="dates">'+up.map(function(x){return '<li><span>'+cap(nice(plan[x.id]))+'</span><b>'+esc(x.title)+'</b></li>'}).join('')+'</ul></section>';
    h+='<section class="block"><p class="note">At this pace you finish on '+nice(plan.end)+'. If you miss a day, the dates move with you. <a href="#/settings">Change your days</a></p></section>';
  }else h+='<section class="next"><p class="when">Project finished</p><h2>You built it, tested it and wrote it up</h2><p>Practise explaining it, then choose what to build next.</p><a class="btn" href="#/cards">Practise for interviews</a></section><section class="block"><a class="btn quiet" href="#/plan">Add your next project idea</a></section>';
  main.innerHTML=h;
  live=spin($('#hero'),{th:n*1.1,speed:calm?0:.75,fault:'outer',fill:function(){return n/T},warm:6,place:heroPlace});
}

/* Plan */
function plan(){
  var sc=schedule(),nx=nextSession(),tot=P.sessions.reduce(function(a,s){return a+s.min},0);
  var h='<header class="top"><h1>Your plan</h1><p>'+P.sessions.length+' sessions, about '+Math.round(tot/60)+' hours in total.'+(nx?' You finish on '+nice(sc.end)+'.':'')+'</p><a class="link" href="#/settings">Change days, session length or take a break</a></header>';
  P.parts.forEach(function(p,pi){
    h+='<section class="part"><h2>'+esc(p)+'</h2>'+P.sessions.filter(function(s){return s.part===pi}).map(function(s){var r=ses(s.id),st=r.done?'done':nx&&nx.id===s.id?'now':'';
      return '<a class="sess" href="#/s/'+s.id+'"><span class="ball '+st+'">'+(idx(s.id)+1)+'</span><span><b>'+esc(s.title)+'</b><small>'+(r.done?'Finished '+nice(iso(new Date(r.done)))+', '+hours(Math.max(1,Math.round(r.secs/60))):cap(nice(sc[s.id]))+', about '+hours(s.min))+'</small></span></a>'}).join('')+'</section>'});
  h+='<section class="block"><h2>Ideas for later projects</h2><p class="note">Write them down when they come to you, then keep going with this one. When you\'re ready, ask Claude to turn one into a plan here.</p>'
   +(S.ideas.length?'<ul class="dates">'+S.ideas.map(function(x){return '<li style="grid-template-columns:minmax(0,1fr) auto"><div><b>'+esc(x.title)+'</b>'+(x.note?'<br>'+esc(x.note):'')+'</div><button class="link bad" data-a="delidea" data-id="'+esc(x.id)+'">Delete</button></li>'}).join('')+'</ul>':'')
   +'<label class="f" for="it">Project idea</label><input id="it" maxlength="150" autocomplete="off"><label class="f" for="in">What would it show you can do?</label><textarea id="in" maxlength="1500"></textarea><button class="btn quiet" data-a="addidea" style="margin-top:12px">Add idea</button></section>';
  main.innerHTML=h;
}

/* Session */
var T0=0,TK=0,paused=false,cur=null,wake=null;
function timerNow(){return cur?cur.secs+(T0?Math.min(5400,(Date.now()-T0)/1000):0):0}
function timerBank(){if(cur&&T0){cur.secs=Math.round(timerNow());T0=Date.now();if(cur.secs>5)save(cur)}}
function timerStop(){if(cur){timerBank()}T0=0;cur=null;clearInterval(TK);if(wake){try{wake.release()}catch(e){}wake=null}}
function awake(){if(navigator.wakeLock&&document.visibilityState==='visible'&&T0)navigator.wakeLock.request('screen').then(function(w){wake=w}).catch(function(){})}
function timerStart(r){if(cur&&cur!==r)timerStop();if(cur===r&&T0)return;cur=r;if(!paused)T0=Date.now();clearInterval(TK);TK=setInterval(paintTimer,1000);awake()}
function paintTimer(){var b=$('.timer');if(!b||!cur)return;var s=P.sessions[idx(cur.sid)],m=Math.floor(timerNow()/60),over=m>=s.min;b.classList.toggle('over',over);b.textContent=(T0?'':'Paused, ')+m+' of '+s.min+' min';b.setAttribute('aria-label',(T0?'Timer running, ':'Timer paused, ')+m+' of '+s.min+' minutes. Tap to '+(T0?'pause':'start'));if(over&&!cur.told){cur.told=1;toast('That\'s your planned time. It\'s fine to stop here.')}}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')timerBank();else awake()});
window.addEventListener('pagehide',timerBank);

function stepBody(s,st,i,r){
  var h='<h2>'+esc(st.k==='say'?'Explain it':st.k==='save'?'Save it to GitHub':st.t)+'</h2>',v=res().v,k=i+'';
  if(st.k==='say'){
    return h+'<p>'+'Say your answer out loud before you look. If you can explain it, you own it.'+'</p><p class="ask">'+esc(st.q)+'</p><div id="ans" hidden><div class="see"><b>One good answer</b>'+esc(st.a)+'</div><p>How did yours compare?</p><div class="two"><button class="pick" data-a="know" data-v="yes" aria-pressed="'+(r.know==='yes')+'">I can explain it</button><button class="pick" data-a="know" data-v="again" aria-pressed="'+(r.know==='again')+'">I need another look</button></div></div><button class="btn quiet" data-a="reveal">Show an answer</button>'}
  h+=paras(st.b);
  if(st.k==='save'){
    var L=[];L.push('In Colab, choose File, then Save a copy in GitHub.');
    if(st.first)L.push('The first time, a window asks to connect GitHub. Sign in and click Authorize. If nothing opens, allow pop-ups for this site.');
    L.push('Repository: choose `'+P.repo+'`. Branch: main.');L.push('File path: `bearing_faults.ipynb`. Keep the same name every time.');L.push('Commit message: `'+st.m+'`');L.push('Click OK.');
    return h+todo(L,r,k)+'<div class="see"><b>You should see</b>GitHub opens and shows your notebook with its latest plots.</div>'+bads([['The repo isn\'t in the list','Colab only shows public repos unless you tick Include private repos. Check that yours is public.'],['It saved under another name','That\'s fine for now. Next time, type `bearing_faults.ipynb` in File path.']])}
  if(st.k==='play')h+=rig(st.w);
  if(st.tree)h+='<div class="tree"><div class="pre">'+esc(st.tree.join('\n'))+'</div></div>';
  if(st.k==='read'&&st.list)h+='<ol class="plain">'+st.list.map(function(x){return '<li>'+fmt(x)+'</li>'}).join('')+'</ol>';
  if(st.k==='do')h+=todo(st.list,r,k);
  if(st.k==='code'){
    var T=chosenT(),needT=st.code.some(function(l){return l[0].indexOf('{T}')>=0});
    if(needT&&T===null)h+='<div class="miss">You haven\'t chosen a threshold yet. Go back two steps and set one first.</div>';
    if(idx(curStep().s.id)>=2&&curStep().s.steps.findIndex(function(x){return x.k==='code'})===i)h+='<div class="see"><b>Before your first cell today</b>In Colab, choose Runtime, then Run all, and wait for it to finish. Then click your last cell and press + Code.</div>';
    h+=codeBox(st,T);
    var out=st.out;if(out==='{CROSSTAB}')out=T===null?'':crosstab(T);
    if(out)h+='<div class="out"><b>You should see</b><div class="pre">'+esc(out)+'</div></div>'+(st.loose?'<p class="note">Your spacing or last digits may differ slightly.</p>':/\nname|\nkind/.test(out)?'<p class="note">Colab draws this as a neat table.</p>':'');
    if(st.plot)h+='<div class="out"><b>Your plot should look like this</b><canvas class="plot" data-plot="'+st.plot+'" role="img" aria-label="'+esc(st.see||'Example plot')+'"></canvas></div>';
  }
  if(st.k==='quiz'){
    var q=r.quiz[k];h+='<p class="ask">'+esc(st.q)+'</p><div class="opts">'+st.o.map(function(o,j){var c=q===undefined?'':j===st.a?' right':j===q?' wrong':'';return '<button class="opt'+c+'" data-a="quiz" data-j="'+j+'"'+(q!==undefined?' disabled':'')+'>'+esc(o)+'</button>'}).join('')+'</div>'
     +(q===undefined?'':'<div class="fb'+(q===st.a?'':' no')+'" role="status"><b>'+(q===st.a?'Right':'Not quite')+'</b><p>'+fmt(st.why)+'</p></div>')}
  if(st.k==='check'){
    var a=v[st.key];h+='<p class="ask"><label for="num">'+esc(st.q)+'</label></p><div class="enter"><input id="num" inputmode="decimal" autocomplete="off" value="'+(a===undefined?'':esc(a))+'"><button class="btn" data-a="check">Check</button></div>'+(st.unit?'<p class="note">In '+esc(st.unit)+'</p>':'')+'<div id="fb" role="status"></div>'}
  if(st.k==='open')h+='<a class="btn quiet" href="#/doc/'+st.doc+'">'+(st.doc==='own'?'Write in your own words':'Open the draft')+'</a><p class="note" style="margin-top:14px">Come back here through Today when you\'re done.</p>';
  if(st.save)h+='<label class="f" for="sv">'+esc(st.save[1])+'<small>This fills in your README, CV and LinkedIn drafts later.</small></label><div class="enter"><input id="sv" type="url" inputmode="url" autocapitalize="off" autocorrect="off" placeholder="'+esc(st.save[2])+'" value="'+esc(v[st.save[0]]||'')+'"><button class="btn" data-a="savelink" data-k="'+st.save[0]+'">Save</button></div>';
  if(st.see&&!st.plot)h+='<div class="see"><b>You should see</b>'+fmt(st.see)+'</div>';else if(st.see)h+='<p>'+fmt(st.see)+'</p>';
  return h+bads(st.bad);
}
function bads(b){return b&&b.length?'<div class="bads"><h3>If something goes wrong</h3>'+b.map(function(x){return '<details class="bad"><summary>'+fmt(x[0])+'</summary><div><p>'+fmt(x[1])+'</p></div></details>'}).join('')+'</div>':''}
function todo(L,r,k){return '<ul class="todo">'+L.map(function(x,j){var on=!!r.ticks[k+'-'+j];return '<li'+(on?' class="off"':'')+'><button class="tick" role="checkbox" aria-checked="'+on+'" aria-label="Step '+(j+1)+' done" data-a="tick" data-k="'+k+'-'+j+'"><i></i></button><span>'+fmt(x)+'</span></li>'}).join('')+'</ul>'}
function paintCode(s){
  var lead=s.match(/^ */)[0].length,body=s.slice(lead),out='',re=/(f?"[^"]*")|(\b\d+(?:\.\d+)?\b)/g,last=0,m;
  while((m=re.exec(body))){out+=esc(body.slice(last,m.index))+'<span class="'+(m[1]?'q':'n')+'">'+esc(m[0])+'</span>';last=m.index+m[0].length}
  return '<s>'+'·'.repeat(lead)+'</s>'+out+esc(body.slice(last));
}
function codeText(st,T){return st.code.map(function(l){return l[0].replace('{T}',T===null?'0':T)}).join('\n')}
function codeBox(st,T){return '<div class="code"><div class="head"><span>Tap a line to see what it does</span><button data-a="copycode">Copy</button></div>'+st.code.map(function(l,j){return l[0]===''?'<div class="gap"></div>':'<button class="ln" aria-expanded="false" data-a="line" data-j="'+j+'">'+paintCode(l[0].replace('{T}',T===null?'0':T))+'</button>'}).join('')+'</div>'}

function session(sid){
  var s=P.sessions[idx(sid)],r=ses(sid),i=Math.min(r.step,s.steps.length-1),st=s.steps[i],last=i===s.steps.length-1;
  timerStart(r);
  main.innerHTML='<div class="bar"><div class="row"><a href="#/">Leave</a><button class="timer" data-a="timer"></button></div><div class="track">'+s.steps.map(function(x,j){return '<button class="'+(j===i?'on':j<i?'was':'')+'" data-a="jump" data-j="'+j+'" aria-label="Step '+(j+1)+' of '+s.steps.length+': '+esc(x.t||(x.k==='say'?'Explain it':'Save it to GitHub'))+'"'+(j===i?' aria-current="step"':'')+'><i></i></button>'}).join('')+'</div></div>'
   +'<article class="step">'+stepBody(s,st,i,r)+'</article>'
   +'<div class="foot"><button class="btn quiet" data-a="prev"'+(i?'':' disabled style="opacity:.4"')+'>Back</button><button class="btn" data-a="'+(last?'finish':'nextstep')+'">'+(last?(r.done?'Done':'Finish session '+(idx(sid)+1)):'Next')+'</button></div>';
  paintTimer();
  $$('canvas.plot').forEach(function(c){plot(c,c.dataset.plot)});
  if(st.k==='play')rigStart(st.w);
  if(st.k==='check'&&res().v[st.key]!==undefined)checkNum(true);
}
function curStep(){var r=route(),s=P.sessions[idx(r[1])],q=ses(r[1]);return {s:s,r:q,i:q.step,st:s.steps[q.step]}}
function setStep(j){var c=curStep();c.r.step=Math.max(0,Math.min(c.s.steps.length-1,j));timerBank();save(c.r);if(live){live.stop();live=null}session(c.s.id);window.scrollTo(0,0);main.focus({preventScroll:true})}
function parseNum(t){t=String(t).trim().replace(/\s/g,'');if(/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t))t=t.replace(/,/g,'');else t=t.replace(',','.');return /^-?(\d+\.?\d*|\.\d+)$/.test(t)?Number(t):NaN}
function checkNum(quiet){
  var c=curStep(),st=c.st,f=$('#fb'),x=parseNum($('#num').value),ans=st.ans,tol=st.tol;
  if(isNaN(x)){f.innerHTML='<div class="fb no"><b>Type a number</b><p>Use digits only, such as 107.4</p></div>';return}
  if(st.dyn){var T=chosenT();if(T===null){f.innerHTML='<div class="fb no"><b>Choose a threshold first</b><p>Go back to the step called Choose your threshold.</p></div>';return}ans=testResults(T)[st.dyn];tol=0}
  var ok=Math.abs(x-ans)<=tol+1e-9;
  if(ok&&!quiet)setRes(st.key,x);
  if(!ok&&!quiet&&res().v[st.key]!==undefined){delete res().v[st.key];save(res())}
  f.innerHTML='<div class="fb'+(ok?'':' no')+'"><b>'+(ok?'That\'s right':'Not what we expected')+'</b><p>'+fmt(ok?st.ok:st.no)+(st.dyn&&!ok?' With your threshold of '+chosenT()+', the answer should be '+ans+'.':'')+'</p></div>';
}
function done(sid){
  var s=P.sessions[idx(sid)],r=ses(sid),nx=nextSession(),sc=schedule(),n=nDone(),T=P.sessions.length;
  main.innerHTML='<section class="hero"><canvas id="hero" role="img" aria-label="'+n+' of '+T+' sessions filled in"></canvas><div class="say"><h1>Session '+(idx(sid)+1)+' done</h1><p>'+n+' of '+T+' finished. You worked for '+hours(Math.max(1,Math.round(r.secs/60)))+'.</p></div></section>'
   +'<section class="next"><h2>Write one line while it\'s fresh</h2><p>What did you learn, or what was hard? You\'ll use this in your report.</p><label class="f" for="note" hidden>Your note</label><textarea id="note" aria-label="Your note" maxlength="3000">'+esc(r.note)+'</textarea><button class="btn" data-a="note" data-sid="'+sid+'" style="margin-top:12px">Save and stop here</button>'
   +(nx?'<a class="btn quiet" style="margin-top:10px" href="#/s/'+nx.id+'">Go on to session '+(idx(nx.id)+1)+'</a>':'')+'</section>'
   +'<section class="block"><p class="note">'+(nx?'Next: '+esc(nx.title)+', '+nice(sc[nx.id])+'. Stopping on time is part of the plan. It\'s how you finish.':'That was the last session. Your drafts are under Show it.')+'</p></section>';
  live=spin($('#hero'),{th:0,speed:calm?0:3,fill:function(){return n/T},warm:6,place:heroPlace});
}

/* Interactive pieces */
var EN=[['The raw recording','raw','Bursts of fast ringing, with quiet gaps between them.'],['Keep the ringing','band','A filter removes everything outside 2,000 to 5,000 Hz.'],['Trace the outline','env','Each burst becomes one bump. The fast wiggles are gone.'],['Measure the rhythm','spec','A spectrum of the outline. The tall spike is how often the bumps repeat: 107.6 times a second.']];
function rig(w){
  if(w==='bearing')return '<div class="rig"><div class="ctl"><div class="seg" role="radiogroup" aria-label="Where the damage is">'+[['none','Healthy'],['outer','Outer race'],['inner','Inner race'],['ball','A ball']].map(function(x){return '<button class="pick" role="radio" aria-checked="'+(x[0]==='outer')+'" data-a="fault" data-v="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div></div><canvas id="rig" role="img" aria-label="A bearing you can turn, with a strip showing each knock"></canvas><div class="ctl"><p class="count" id="cnt" style="margin-top:0"></p><label class="sl">Shaft speed here<input type="range" id="spd" min="0" max="8" step="0.2" value="'+(calm?0:2.4)+'"></label><button class="pick" style="width:100%;margin-top:6px" data-a="sound" aria-pressed="false">Play a click for each knock</button></div></div>';
  if(w==='mixer')return '<div class="rig"><canvas id="rig" style="height:320px" role="img" aria-label="A mixed vibration and its spectrum"></canvas><div class="ctl"><label class="sl"><span>First wave <output id="o1"></output></span><input type="range" id="m1" min="10" max="200" step="5" value="50"></label><label class="sl"><span>Second wave <output id="o2"></output></span><input type="range" id="m2" min="10" max="200" step="5" value="120"></label><label class="sl"><span>Size of the second wave <output id="o3"></output></span><input type="range" id="m3" min="0" max="1" step="0.1" value="0.5"></label></div></div>';
  if(w==='envelope')return '<div class="rig"><canvas id="rig" style="height:230px" role="img" aria-label="The recording at each stage"></canvas><div class="ctl"><div class="seg" role="radiogroup" aria-label="Stage">'+EN.map(function(e,j){return '<button class="pick" role="radio" aria-checked="'+(j===0)+'" data-a="stage" data-j="'+j+'" aria-label="'+(j+1)+': '+e[0]+'">'+(j+1)+'</button>'}).join('')+'</div><p class="count" id="cnt"></p></div></div>';
  if(w==='threshold')return '<div class="rig"><canvas id="rig" style="height:270px" role="img" aria-label="Practice scores with your threshold line"></canvas><div class="ctl"><label class="sl"><span>Your threshold <output id="o1"></output></span><input type="range" id="thr" min="2" max="60" step="1" value="'+(chosenT()||5)+'"></label><p class="count" id="cnt"></p></div></div>';
  return '';
}
function rigStart(w){
  var c=$('#rig'),cnt=$('#cnt');
  if(w==='bearing'){
    var lastTxt='';
    live=spin(c,{speed:Number($('#spd').value),fault:'outer',place:function(W,H){var sh=74;return {x:W/2,y:(H-sh)/2,R:(H-sh)/2-12,top:H-sh,sh:sh}},onFrame:function(st){
      var turns=Math.abs(st.th-st.turn0)/TAU,t;
      if(st.fault==='none')t='<b>No knocks.</b> A healthy bearing just rolls.';
      else t='<b>'+st.knocks+'</b> knocks in <b>'+turns.toFixed(1)+'</b> turns'+(turns>=2?', so about <b>'+(st.knocks/turns).toFixed(1)+'</b> per turn':'. Let it run for a few turns.');
      if(t!==lastTxt){lastTxt=t;cnt.innerHTML=t}}});
    $('#spd').addEventListener('input',function(){live.st.speed=Number(this.value);this.setAttribute('aria-valuetext',this.value==='0'?'stopped':this.value)});
  }
  if(w==='mixer'){
    var D=function(){var a=+$('#m1').value,b=+$('#m2').value,z=+$('#m3').value;$('#o1').textContent=a+' Hz';$('#o2').textContent=b+' Hz';$('#o3').textContent=z.toFixed(1);
      var f=fit(c),g=f.g,W=f.w-40,wv=[],i;g.clearRect(0,0,f.w,f.h);for(i=0;i<=600;i++){var t=i/600*.1;wv.push(Math.sin(TAU*a*t)+z*Math.sin(TAU*b*t))}
      axes(g,20,30,W,95,{x0:0,x1:.1,ticks:[0,.05,.1],fmt:function(t){return t+' s'},title:'The mixed vibration'});line(g,wv,20,30,W,95,-2.1,2.1,INK,1.6);
      axes(g,20,180,W,95,{x0:0,x1:210,ticks:[0,50,100,150,200],fmt:function(t){return t+(t===200?' Hz':'')},title:'Its spectrum'});
      var bars=a===b?[[a,1+z]]:[[a,1],[b,z]];bars.forEach(function(q){var X=20+q[0]/210*W,hh=q[1]/2.1*95;g.fillStyle=BLUE;g.fillRect(X-2,275-hh,4,hh)})};
    ['m1','m2','m3'].forEach(function(k){$('#'+k).addEventListener('input',D)});D();if(document.fonts)document.fonts.ready.then(D);
  }
  if(w==='envelope')stage(0);
  if(w==='threshold'){
    var t=$('#thr'),rows=[['healthy','Healthy',0],['ball small','Ball damage',0],['outer small','Outer race',1],['inner small','Inner race',1]],data=PLOTS.scores.filter(function(r){return !isTest(r)});
    var D2=function(){var T=+t.value,f=fit(c),g=f.g,L=20,W=f.w-40,X=function(v){return L+Math.log(Math.max(1,v))/Math.log(130)*W};g.clearRect(0,0,f.w,f.h);
      g.fillStyle='#FBFDFA';g.fillRect(L,14,W,214);g.fillStyle='#F8E1D3';g.fillRect(X(T),14,L+W-X(T),214);
      var hit=0,fa=0;rows.forEach(function(R,j){var y=14+j*53.5;g.strokeStyle='#D3DFD6';g.beginPath();g.moveTo(L,y+53.5);g.lineTo(L+W,y+53.5);g.stroke();g.font='600 14px Barlow, sans-serif';g.fillStyle=INK;g.textAlign='left';g.textBaseline='top';g.fillText(R[1],L+7,y+5);
        data.filter(function(r){return r[0]===R[0]}).forEach(function(r,q){var m=Math.max(r[1],r[2]),on=m>=T;if(on)R[2]?hit++:fa++;g.beginPath();g.arc(X(m),y+31+((q*7)%5-2)*3.4,4,0,TAU);g.fillStyle=on?(R[2]?BLUE:HOT):'rgba(16,49,43,.4)';g.fill()})});
      g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.moveTo(X(T),8);g.lineTo(X(T),234);g.stroke();g.lineWidth=1;g.font='12px Barlow, sans-serif';g.fillStyle=SOFT;g.textAlign='center';[1,3,10,30,100].forEach(function(v){g.fillText(v,Math.max(L+4,X(v)),236)});g.fillText('Knock score',L+W/2,252);
      $('#o1').textContent=T;cnt.innerHTML='Damage caught: <b>'+hit+' of 80</b>. False alarms: <b>'+fa+' of 55</b>.'};
    t.addEventListener('input',D2);t.addEventListener('change',function(){setRes('threshold',+t.value);['hitOuter','hitInner','falseH','missBall'].forEach(function(k){delete res().v[k]});save(res());toast('Threshold set to '+t.value)});
    D2();if(document.fonts)document.fonts.ready.then(D2);
  }
}
function stage(j){var e=EN[j],c=$('#rig'),f=fit(c),g=f.g,W=f.w-40;g.clearRect(0,0,f.w,f.h);
  if(e[1]==='spec'){axes(g,20,30,W,165,{x0:10,x1:400,ticks:[100,200,300,400],fmt:function(t){return t+(t===400?' Hz':'')},title:e[0]});line(g,PLOTS.env.o,20,30,W,165,0,.62,BLUE,1.6)}
  else{axes(g,20,30,W,165,{x0:0,x1:.04,ticks:[0,.02,.04],fmt:function(t){return t+' s'},title:e[0]});if(e[1]==='env')line(g,PLOTS.steps.band,20,30,W,165,-3.8,3.8,'#B9C9BF');line(g,PLOTS.steps[e[1]],20,30,W,165,-3.8,3.8,e[1]==='env'?BLUE:HOT,e[1]==='env'?2.4:1.3)}
  $('#cnt').textContent=e[2];$$('[data-a=stage]').forEach(function(b,i){b.setAttribute('aria-checked',i===j)})}

/* Show it */
var DOCS=[['readme','README for GitHub','The front page of your repo. Paste it into README.md.'],['report','Two-page report','An outline with your numbers in place, for lecturers and graduate schools.'],['linkedin','LinkedIn project','Goes in the Projects section of your profile.'],['post','LinkedIn post','Goes with your envelope spectrum picture.'],['cv','CV lines','Goes under Projects on your CV.'],['early','First message to a lecturer','Send this now, while you\'re still working on the project.'],['lecturer','Message when you\'ve finished','Asks for feedback and a machine to test on.']];
function show(){
  var d=drafts(),n=P.sessions.filter(function(s){return ses(s.id).done}).length;
  main.innerHTML='<header class="top"><h1>Show your work</h1><p>These drafts write themselves from the results you check in each session. Edit them until they sound like you.</p></header>'
   +'<section class="part docs"><h2>Your own words</h2><a href="#/doc/own"><b>Why you did it and what you learned</b><small>A few sentences that go into the drafts below.</small></a></section>'
   +'<section class="part docs"><h2>Drafts</h2>'+DOCS.map(function(x){var m=d[x[0]].miss.length;return '<a href="#/doc/'+x[0]+'"><b>'+x[1]+'</b><small>'+(m?m+(m===1?' thing':' things')+' still to add':'Ready to use')+'</small></a>'}).join('')+'</section>'
   +'<section class="part docs"><h2>Interviews</h2><a href="#/cards"><b>Practise explaining it</b><small>'+(n?n+(n===1?' question':' questions')+' from sessions you\'ve finished.':'Questions appear here as you finish sessions.')+'</small></a></section>';
}
var OWN=[['name','Your name','Used in your report and messages.',0],['why','Why did you pick this project?','One or two sentences.',1],['surprise','What surprised you?','For example, something you expected that turned out wrong.',1],['hard','What was the hardest part, and how did you get past it?','Interviewers ask this a lot.',1]];
function doc(id){
  var o=own(),h='<div class="pad" style="padding-top:12px"><a class="back" href="#/show">Back to Show your work</a>';
  if(id==='own'){
    var notes=P.sessions.filter(function(s){return ses(s.id).note.trim()});
    main.innerHTML=h+'<h1 style="margin-top:8px">In your own words</h1>'+OWN.map(function(f){var v=esc(o.v[f[0]]||'');return '<label class="f" for="w-'+f[0]+'">'+f[1]+'<small>'+f[2]+'</small></label>'+(f[3]?'<textarea id="w-'+f[0]+'" data-own="'+f[0]+'" maxlength="2500">'+v+'</textarea>':'<input id="w-'+f[0]+'" data-own="'+f[0]+'" maxlength="120" autocomplete="name" value="'+v+'">')}).join('')+'<p class="note" style="margin-top:12px">Saved as you type.</p>'
     +(notes.length?'<h2 style="margin:22px 0 10px">Your session notes</h2><ul class="dates">'+notes.map(function(s){return '<li style="grid-template-columns:1fr"><div><b>'+esc(s.title)+'</b><br>'+esc(ses(s.id).note)+'</div></li>'}).join('')+'</ul>':'')+'</div>';return}
  var d=DOCS.find(function(x){return x[0]===id});if(!d){show();return}
  var g=drafts()[id],ed=typeof o.edits[id]==='string';
  main.innerHTML=h+'<h1 style="margin-top:8px">'+d[1]+'</h1><p style="margin-top:8px">'+d[2]+'</p>'
   +(id==='lecturer'||id==='early'?'<label class="f" for="w-l">Lecturer\'s title and surname</label><input id="w-l" data-own="lecturer" maxlength="80" placeholder="Dr. Mensah" value="'+esc(o.v.lecturer||'')+'"><label class="f" for="w-t">What they work on</label><input id="w-t" data-own="topic" maxlength="120" placeholder="machine vibration" value="'+esc(o.v.topic||'')+'">':'')
   +'<div id="miss">'+missBox(g)+'</div><div class="acts"><button class="btn" data-a="send">Send</button><button class="btn quiet" data-a="copydoc">Copy</button></div><p class="note" id="edn">'+(ed?'You\'re seeing your edited version. New results won\'t change it.':'You can edit this. Your changes are saved.')+'</p><button class="link" data-a="redraft"'+(ed?'':' hidden')+'>Replace my edits with a fresh draft</button><label for="draft" hidden>Draft</label><textarea class="draft" id="draft" aria-label="'+d[1]+'" data-doc="'+id+'" maxlength="29000">'+esc(ed?o.edits[id]:g.text)+'</textarea></div>';
}
function missBox(g){return g.miss.length?'<div class="miss"><b>Not in this draft yet</b><ul>'+g.miss.map(function(m){return '<li>'+esc(m)+'</li>'}).join('')+'</ul></div>':''}
function cards(){
  var L=P.sessions.filter(function(s){return ses(s.id).done}).map(function(s){return {s:s,st:s.steps[s.steps.length-1],r:ses(s.id)}}).sort(function(a,b){return (a.r.know==='yes')-(b.r.know==='yes')});
  main.innerHTML='<div class="pad" style="padding-top:12px"><a class="back" href="#/show">Back to Show your work</a><h1 style="margin:8px 0">Practise explaining it</h1>'
   +(L.length?'<p>Answer out loud, then open the card. The ones you wanted to look at again come first.</p>'+L.map(function(x){return '<details class="item"><summary>'+esc(x.st.q)+'</summary><div><p>'+esc(x.st.a)+'</p><p class="note">From session '+(idx(x.s.id)+1)+(x.r.know==='yes'?'. You can explain this one.':'.')+'</p></div></details>'}).join(''):'<p>Finish your first session and its question will appear here.</p><a class="btn" href="#/">Go to today\'s session</a>')+'</div>';
}

/* Help */
function help(){
  main.innerHTML='<header class="top"><h1>Stuck?</h1><p>Type a word, or paste the last line of the error.</p></header><div class="pad"><input id="find" type="search" aria-label="Search help" placeholder="NameError, upload, kurtosis" autocapitalize="off" autocorrect="off"><div id="found" style="margin-top:20px"></div></div>';
  findHelp('');
}
function findHelp(q){
  var stop={error:1,the:1,is:1,not:1,a:1,to:1,'in':1,of:1,my:1,line:1,file:1,and:1,on:1,i:1,for:1},ws=(q.toLowerCase().match(/[a-z0-9.]+/g)||[]).filter(function(w){return w.length>1&&!stop[w]}),err=(q.match(/[A-Z][A-Za-z]+Error/)||[''])[0].toLowerCase(),n=0;
  function hit(x){if(!q.trim())return true;var t=(x[0]+' '+x[1]).toLowerCase();if(err)return x[0].toLowerCase().indexOf(err)>=0;return ws.length?ws.every(function(w){return t.indexOf(w)>=0}):t.indexOf(q.trim().toLowerCase())>=0}
  function sec(t,L){L=L.filter(hit);n+=L.length;return L.length?'<h2 style="margin:0 0 10px">'+t+'</h2>'+L.map(function(x){return '<details class="item"><summary>'+esc(x[0])+'</summary><div>'+paras(x[1].split('\n'))+'</div></details>'}).join('')+'<div style="height:28px"></div>':''}
  var h=sec('Errors and problems',HELP.errors)+sec('How to',HELP.how)+sec('What words mean',HELP.words);
  $('#found').innerHTML=n?h:'<h2>Nothing matches that</h2><p style="margin-top:8px">Try only the error\'s name, such as TypeError. If that doesn\'t help, send Claude a screenshot of the whole error and your cell.</p>';
}

/* Settings */
function settings(){
  var s=S.set,ab=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  main.innerHTML='<header class="top"><h1>Settings</h1></header><section class="part"><h2>Days you\'ll work</h2><div class="days">'+[1,2,3,4,5,6,0].map(function(d){return '<button class="pick" data-a="day" data-d="'+d+'" aria-pressed="'+(s.days.indexOf(d)>=0)+'" aria-label="'+DAYS[d]+'">'+ab[d]+'</button>'}).join('')+'</div><h2>Time each day</h2><div class="two"><button class="pick" data-a="per" data-v="1" aria-pressed="'+(s.per===1)+'">About 1 hour</button><button class="pick" data-a="per" data-v="2" aria-pressed="'+(s.per===2)+'">About 2 hours</button></div>'
   +'<label class="f" for="until" style="margin-top:0">Take a break until<small>For exams or a rest. The plan starts again the day after.</small></label><div class="enter"><input id="until" type="date" value="'+esc(s.until)+'"><button class="btn quiet" data-a="nobreak">Clear</button></div></section>'
   +'<section class="part"><h2>Keep your work safe</h2><p style="margin-top:8px">Your progress is saved on this phone only. Back it up now and then, and save the file to iCloud Drive.</p><div class="acts"><button class="btn quiet" data-a="backup">Back up</button><button class="btn quiet" data-a="restore">Restore</button></div><input type="file" id="file" accept=".json,application/json" hidden><button class="link bad" data-a="wipe">Delete everything</button></section>'
   +'<section class="part"><h2>About</h2><p style="margin-top:8px">The recordings behind this project come from the <a href="https://engineering.case.edu/bearingdatacenter" target="_blank" rel="noopener">Case Western Reserve University Bearing Data Center</a>. This app isn\'t connected with the university.</p><p class="note" id="ver">Version '+VERSION+'. '+(offline?'Ready for offline use.':'Getting ready for offline use.')+'</p></section>';
}
async function share(name,text,file){
  try{if(file){var f=new File([text],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return true}var a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},5000);return true}
    if(navigator.share){await navigator.share({title:name,text:text});return true}
    return await copy(text);
  }catch(e){if(e&&e.name==='AbortError')return true;return file?(toast('The backup couldn\'t be shared. Try again.'),false):copy(text)}
}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('Copied');return true}catch(e){toast('Couldn\'t copy. Press and hold the text instead.');return false}}

/* Taps */
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a,c;
  if(a==='nextstep')return setStep(curStep().i+1);
  if(a==='prev')return setStep(curStep().i-1);
  if(a==='jump')return setStep(+b.dataset.j);
  if(a==='finish'){c=curStep();timerBank();if(!c.r.done)c.r.done=new Date().toISOString();c.r.step=0;save(c.r);return go('done/'+c.s.id)}
  if(a==='timer'){if(T0){timerBank();T0=0;paused=true}else{paused=false;T0=Date.now();awake()}return paintTimer()}
  if(a==='tick'){c=curStep();var k=b.dataset.k,on=!c.r.ticks[k];if(on)c.r.ticks[k]=1;else delete c.r.ticks[k];b.setAttribute('aria-checked',on);b.parentNode.classList.toggle('off',on);return save(c.r)}
  if(a==='quiz'){c=curStep();c.r.quiz[c.i]=+b.dataset.j;save(c.r);var y=scrollY;session(c.s.id);window.scrollTo(0,y);return}
  if(a==='check')return checkNum();
  if(a==='reveal'){$('#ans').hidden=false;b.hidden=true;return}
  if(a==='know'){c=curStep();c.r.know=b.dataset.v;save(c.r);$$('[data-a=know]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});return}
  if(a==='line'){var open=b.getAttribute('aria-expanded')==='true';$$('.ln[aria-expanded=true]').forEach(function(x){x.setAttribute('aria-expanded','false')});$$('.why').forEach(function(x){x.remove()});if(!open){b.setAttribute('aria-expanded','true');var w=document.createElement('div');w.className='why';w.innerHTML=fmt(curStep().st.code[+b.dataset.j][1]);b.after(w)}return}
  if(a==='copycode')return copy(codeText(curStep().st,chosenT()));
  if(a==='savelink'){var u=$('#sv').value.trim();if(!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(u))return toast('It should look like '+$('#sv').placeholder);setRes(b.dataset.k,u.replace(/\/$/,''));return toast('Saved')}
  if(a==='fault'){$$('[data-a=fault]').forEach(function(x){x.setAttribute('aria-checked',x===b)});return live.reset(b.dataset.v)}
  if(a==='sound'){live.st.sound=!live.st.sound;b.setAttribute('aria-pressed',live.st.sound);return}
  if(a==='stage')return stage(+b.dataset.j);
  if(a==='note'){var r=ses(b.dataset.sid);r.note=$('#note').value.trim();save(r);toast('Saved. See you next time.');return go('')}
  if(a==='addidea'){var t=$('#it').value.trim();if(!t){toast('Give the idea a name first');return $('#it').focus()}var x={id:'idea:'+Date.now(),type:'idea',title:t,note:$('#in').value.trim()};S.ideas.push(x);save(x);plan();return toast('Idea added')}
  if(a==='delidea'){if(armed!==b.dataset.id){armed=b.dataset.id;b.textContent='Tap again to delete';return}delItem(armed);S.ideas=S.ideas.filter(function(i){return i.id!==armed});armed='';return plan()}
  if(a==='send')return share(P.title,$('#draft').value);
  if(a==='copydoc')return copy($('#draft').value);
  if(a==='redraft'){if(armed!=='re'){armed='re';b.textContent='Tap again to lose your edits';return}armed='';delete own().edits[$('#draft').dataset.doc];save(own());return doc($('#draft').dataset.doc)}
  if(a==='day'){var d=+b.dataset.d,i=S.set.days.indexOf(d);if(i>=0&&S.set.days.length===1)return toast('Keep at least one day');if(i>=0)S.set.days.splice(i,1);else S.set.days.push(d);b.setAttribute('aria-pressed',i<0);return save(S.set)}
  if(a==='per'){S.set.per=+b.dataset.v;$$('[data-a=per]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});return save(S.set)}
  if(a==='nobreak'){S.set.until='';$('#until').value='';save(S.set);return toast('Break cleared')}
  if(a==='backup')return makeBackup().then(function(t){return share('benchwork-backup-'+iso(new Date())+'.json',t,true)});
  if(a==='restore')return $('#file').click();
  if(a==='wipe'){if(armed!=='wipe'){armed='wipe';b.textContent='Tap again to delete everything';return}armed='';clearAll().then(loadAll).then(function(){toast('Everything was deleted');go('')})}
});
document.addEventListener('input',function(e){
  var t=e.target;
  if(t.id==='find')return findHelp(t.value);
  if(t.dataset.own){own().v[t.dataset.own]=t.value;save(own());var D=$('#draft');if(D){var g=drafts()[D.dataset.doc];$('#miss').innerHTML=missBox(g);if(typeof own().edits[D.dataset.doc]!=='string')D.value=g.text}return}
  if(t.dataset.doc){own().edits[t.dataset.doc]=t.value;save(own());$('[data-a=redraft]').hidden=false;$('#edn').textContent='You\'re seeing your edited version. New results won\'t change it.'}
});
document.addEventListener('change',function(e){
  var t=e.target;
  if(t.id==='until'){if(isDay(t.value)){S.set.until=t.value;save(S.set);toast(t.value?'Enjoy your break':'Break cleared')}}
  if(t.id==='file'&&t.files[0]){var f=t.files[0];t.value='';if(f.size>5e6)return toast('That file is too big to be a backup.');f.text().then(restoreBackup).then(function(n){toast(n?'Restored '+n+(n===1?' item':' items'):'Nothing new in that backup')}).catch(function(x){toast(x.message)})}
});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.id==='num')checkNum();if(e.key==='Enter'&&e.target.id==='sv')$('[data-a=savelink]').click()});
window.addEventListener('hashchange',render);
window.addEventListener('resize',function(){$$('canvas.plot').forEach(function(c){plot(c,c.dataset.plot)})});

openDB().then(loadAll).then(function(){render();if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}).catch(function(){main.innerHTML='<div class="step"><h1>Your saved work couldn\'t open</h1><p style="margin-top:12px">Close the app fully and open it again. If you\'re in a private tab, use a normal one.</p></div>'});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').then(function(){return navigator.serviceWorker.ready}).then(function(){offline=true;var v=$('#ver');if(v)v.textContent='Version '+VERSION+'. Ready for offline use.'}).catch(function(){});
