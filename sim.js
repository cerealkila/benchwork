'use strict';
/* Drawings: the bearing, the paper strip and the plots. Bearing proportions are those of a 6205. */
var INK='#10312B',BLUE='#2039B8',HOT='#D2470B',STEEL='#AEBFB4',PAPER='#F2F6F0',ENAMEL='#CBDACF',SOFT='#4A665E';
var CAGE=0.39828,TAU=Math.PI*2;
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function fit(c){var r=c.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,3),w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));if(c.width!==w||c.height!==h){c.width=w;c.height=h}var g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);return {g:g,w:r.width,h:r.height}}

function drawBearing(g,x,y,R,th,o){
  o=o||{};var u=R/26,i,cage=CAGE*th;
  function ring(a,b,fill){g.beginPath();g.arc(x,y,a*u,0,TAU);g.arc(x,y,b*u,0,TAU,true);g.fillStyle=fill;g.fill()}
  function edge(a,w,c){g.beginPath();g.arc(x,y,a*u,0,TAU);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
  ring(23.5,15.5,'#2B4A43');
  ring(26,22.6,STEEL);ring(16.4,12.5,STEEL);
  g.fillStyle=o.shaft||'#DDE7DF';g.beginPath();g.arc(x,y,12.5*u,0,TAU);g.fill();
  edge(26,1.6,INK);edge(22.6,1.2,INK);edge(16.4,1.2,INK);edge(12.5,1.6,INK);
  edge(24.6,1,'rgba(255,255,255,.55)');edge(14.6,1,'rgba(255,255,255,.55)');
  /* cage */
  edge(19.5,3.1*u,'#8A6A2F');edge(19.5,2.1*u,'#C9A24B');
  /* balls: fill shows progress */
  for(i=0;i<9;i++){
    var a=Math.PI/2+cage+i*TAU/9,bx=x+Math.cos(a)*19.5*u,by=y+Math.sin(a)*19.5*u,br=3.97*u,f=o.fill?Math.max(0,Math.min(1,o.fill*9-i)):0;
    g.beginPath();g.arc(bx,by,br,0,TAU);g.fillStyle='#EDF3EE';g.fill();
    if(f>0){g.save();g.beginPath();g.arc(bx,by,br,0,TAU);g.clip();g.fillStyle=BLUE;g.fillRect(bx-br,by+br-2*br*f,2*br,2*br*f);g.restore()}
    if(o.fault==='ball'&&i===0){var s=2.357*th;g.beginPath();g.arc(bx+Math.cos(s)*br*.72,by+Math.sin(s)*br*.72,br*.26,0,TAU);g.fillStyle=HOT;g.fill()}
    g.beginPath();g.arc(bx,by,br,0,TAU);g.lineWidth=1.4;g.strokeStyle=INK;g.stroke();
    g.beginPath();g.arc(bx-br*.3,by-br*.34,br*.2,0,TAU);g.fillStyle='rgba(255,255,255,.9)';g.fill();
  }
  function pit(r,ang,dir){g.save();g.translate(x+Math.cos(ang)*r*u,y+Math.sin(ang)*r*u);g.rotate(ang);g.beginPath();g.moveTo(0,-1.5*u);g.lineTo(dir*2.1*u,-.3*u);g.lineTo(dir*1.3*u,.5*u);g.lineTo(0,1.5*u);g.closePath();g.fillStyle=HOT;g.fill();g.lineWidth=1;g.strokeStyle=INK;g.stroke();g.restore()}
  if(o.fault==='outer')pit(22.6,Math.PI/2,1);
  if(o.fault==='inner')pit(16.4,Math.PI/2+th,-1);
  /* shaft mark */
  g.save();g.translate(x,y);g.rotate(th+Math.PI/2);g.fillStyle=INK;g.fillRect(8.4*u,-1.5*u,4.1*u,3*u);g.restore();
  g.beginPath();g.arc(x,y,1.1*u,0,TAU);g.fillStyle=INK;g.fill();
  if(o.flash>0){g.globalAlpha=o.flash;g.lineWidth=3;g.strokeStyle=HOT;g.beginPath();g.arc(x,y,(26+3*(1-o.flash))*u,0,TAU);g.stroke();g.globalAlpha=1}
}
var RATE={outer:9*CAGE,inner:9*(1-CAGE),ball:4.7135};

/* A turning bearing on a canvas. Returns a handle with stop(). */
function spin(c,opt){
  var st={th:opt.th||0,w:0,fault:opt.fault||'none',speed:opt.speed||0,ring:0,flash:0,knocks:0,turn0:0,strip:[],drag:null,sound:false},raf=0,last=0,acc=0,ac=null,dead=false;
  st.turn0=st.th;st.w=st.speed;
  function place(){return opt.place?opt.place(c.getBoundingClientRect().width,c.getBoundingClientRect().height):null}
  function ping(){if(!st.sound)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();var o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime;o.frequency.value=st.fault==='inner'?1500:st.fault==='ball'?1900:1150;v.gain.setValueAtTime(.22,t);v.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+.1)}catch(e){}}
  function step(dt){
    var was=st.th,k=RATE[st.fault];
    if(!st.drag){st.w+=(st.speed-st.w)*Math.min(1,dt*1.6);st.th+=st.w*dt}
    if(k){var a=Math.floor(k*was/TAU),b=Math.floor(k*st.th/TAU);if(a!==b){var n=Math.abs(b-a);st.knocks+=n;var amp=st.fault==='inner'?.55+.45*Math.cos(st.th):st.fault==='ball'?.35+.5*Math.abs(Math.sin(st.th*1.7)):1;st.ring=Math.max(st.ring,amp);st.flash=1;ping();if(opt.onKnock)opt.onKnock(st)}}
    st.flash=Math.max(0,st.flash-dt*3.5);
    acc+=dt*110;while(acc>=1){acc--;st.ring*=.87;st.phase=(st.phase||0)+2.1;st.strip.push(Math.sin(st.phase)*st.ring+(Math.random()-.5)*.09*Math.min(1,Math.abs(st.w)+.15))}
    if(st.strip.length>900)st.strip.splice(0,st.strip.length-900);
  }
  function draw(){
    var f=fit(c),g=f.g,p=place()||{x:f.w/2,y:f.h/2,R:Math.min(f.w,f.h)/2-6,top:0,sh:0};
    g.clearRect(0,0,f.w,f.h);
    drawBearing(g,p.x,p.y,p.R,st.th,{fault:st.fault,flash:st.flash,fill:opt.fill?opt.fill():0});
    if(p.sh){
      var t=p.top,m=t+p.sh/2,n=st.strip.length,i;
      g.fillStyle=PAPER;g.fillRect(0,t,f.w,p.sh);
      g.strokeStyle='#C3D3C8';g.lineWidth=1;g.beginPath();var sc=(st.scroll=((st.scroll||0)+(st.moved||0))%22);
      for(i=f.w-sc;i>0;i-=22){g.moveTo(Math.round(i)+.5,t);g.lineTo(Math.round(i)+.5,t+p.sh)}g.moveTo(0,Math.round(m)+.5);g.lineTo(f.w,Math.round(m)+.5);g.stroke();
      g.strokeStyle=INK;g.lineWidth=1.5;g.lineJoin='round';g.beginPath();for(i=0;i<Math.min(n,f.w+2);i++){var X=f.w-i,Y=m-st.strip[n-1-i]*p.sh*.42;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke();
      g.strokeStyle=INK;g.lineWidth=1.5;g.beginPath();g.moveTo(0,t+.5);g.lineTo(f.w,t+.5);if(t+p.sh<f.h-2){g.moveTo(0,t+p.sh-.5);g.lineTo(f.w,t+p.sh-.5)}g.stroke();
    }
  }
  function frame(now){if(dead)return;if(!c.isConnected){stop();return}var dt=last?Math.min(.05,(now-last)/1000):.016;last=now;var a=acc,l=st.strip.length;st.moved=dt*110;step(dt);draw();if(opt.onFrame)opt.onFrame(st);raf=requestAnimationFrame(frame)}
  function ang(e){var r=c.getBoundingClientRect(),p=place()||{x:r.width/2,y:r.height/2};return Math.atan2(e.clientY-r.top-p.y,e.clientX-r.left-p.x)}
  function down(e){var r=c.getBoundingClientRect(),p=place()||{x:r.width/2,y:r.height/2,R:Math.min(r.width,r.height)/2};var dx=e.clientX-r.left-p.x,dy=e.clientY-r.top-p.y;if(dx*dx+dy*dy>p.R*p.R*1.1)return;st.drag={a:ang(e),t:performance.now()};st.w=0;try{c.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()}
  function move(e){if(!st.drag)return;var a=ang(e),d=a-st.drag.a;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;var t=performance.now(),dt=Math.max(.008,(t-st.drag.t)/1000),was=st.th,k=RATE[st.fault];st.th+=d;st.w=st.w*.6+.4*Math.max(-14,Math.min(14,d/dt));st.drag={a:a,t:t};if(k&&Math.floor(k*was/TAU)!==Math.floor(k*st.th/TAU)){st.knocks++;st.ring=1;st.flash=1;ping();if(opt.onKnock)opt.onKnock(st)}}
  function up(){st.drag=null}
  c.addEventListener('pointerdown',down);c.addEventListener('pointermove',move);c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  function stop(){dead=true;cancelAnimationFrame(raf);if(ac)try{ac.close()}catch(e){}}
  if(opt.warm){var sp=st.w;if(calm)st.w=st.speed=.75;for(var q=0;q<opt.warm*60;q++)step(1/60);if(calm){st.speed=sp;st.w=sp}st.knocks=0;st.turn0=st.th;st.flash=0}
  raf=requestAnimationFrame(frame);
  return {st:st,stop:stop,reset:function(f){if(f!==undefined)st.fault=f;st.knocks=0;st.turn0=st.th;st.ring=0}};
}

/* Plots */
function axes(g,x,y,w,h,o){
  g.fillStyle='#FBFDFA';g.fillRect(x,y,w,h);
  g.font='12px Barlow, sans-serif';g.fillStyle=SOFT;g.strokeStyle='#D5E0D8';g.lineWidth=1;g.textBaseline='top';
  (o.ticks||[]).forEach(function(t){var X=x+(t-o.x0)/(o.x1-o.x0)*w;g.beginPath();g.moveTo(X,y);g.lineTo(X,y+h);g.stroke();g.textAlign=t===o.x0?'left':t===o.x1?'right':'center';if(o.labels!==false)g.fillText(o.fmt?o.fmt(t):t.toLocaleString('en-GB'),X,y+h+5)});
  g.strokeStyle='#8FA399';g.strokeRect(x+.5,y+.5,w-1,h-1);
  if(o.mark){var M=x+(o.mark-o.x0)/(o.x1-o.x0)*w;g.save();g.setLineDash([4,3]);g.strokeStyle=HOT;g.lineWidth=1.6;g.beginPath();g.moveTo(M,y);g.lineTo(M,y+h);g.stroke();g.restore()}
  if(o.title){g.font='600 14px Barlow, sans-serif';g.fillStyle=INK;g.textAlign='left';g.textBaseline='bottom';g.fillText(o.title,x,y-4)}
}
function line(g,a,x,y,w,h,lo,hi,col,lw){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.beginPath();a.forEach(function(v,i){var X=x+i/(a.length-1)*w,Y=y+h-(v-lo)/(hi-lo)*h;i?g.lineTo(X,Y):g.moveTo(X,Y)});g.strokeStyle=col;g.lineWidth=lw||1.2;g.lineJoin='round';g.stroke();g.restore()}
var PLOT={
  time:function(g,w,h){var D=PLOTS.time,H=(h-66)/2;var o={x0:0,x1:.1,ticks:[0,.05,.1],fmt:function(t){return t+' s'}};
    axes(g,0,20,w,H,{x0:0,x1:.1,ticks:[0,.05,.1],labels:false,title:'Healthy bearing'});line(g,D.h,0,20,w,H,-3.8,3.8,BLUE);
    o.title='Outer race damage';axes(g,0,46+H,w,H,o);line(g,D.o,0,46+H,w,H,-3.8,3.8,HOT)},
  plain:function(g,w,h){var D=PLOTS.plain,H=(h-86)/2;
    axes(g,0,20,w,H,{x0:0,x1:6000,ticks:[0,2000,4000,6000],title:'Everything up to 6,000 Hz'});line(g,D.full,0,20,w,H,0,.2,BLUE);
    axes(g,0,66+H,w,H,{x0:0,x1:400,ticks:[0,100,200,300,400],mark:107.4,title:'Where the knock should be'});line(g,D.zoom,0,66+H,w,H,0,.02,BLUE)},
  env:function(g,w,h){var D=PLOTS.env,H=(h-66)/2;
    axes(g,0,20,w,H,{x0:10,x1:400,ticks:[100,200,300,400],labels:false,mark:107.4,title:'Healthy'});line(g,D.h,0,20,w,H,0,.62,BLUE);
    axes(g,0,46+H,w,H,{x0:10,x1:400,ticks:[100,200,300,400],mark:107.4,title:'Outer race damage'});line(g,D.o,0,46+H,w,H,0,.62,BLUE)}
};
function plot(c,id){function d(){var f=fit(c);f.g.clearRect(0,0,f.w,f.h);PLOT[id](f.g,f.w,f.h)}d();if(document.fonts)document.fonts.ready.then(d)}
