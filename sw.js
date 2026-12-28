'use strict';
var APP='benchwork',VERSION='1',CACHE=APP+'-shell-v'+VERSION;
var SHELL=['./','index.html','styles.css','content.js','plots.js','help.js','app.js','sim.js','view.js','manifest.json','icon.png','fonts/barlow-latin-400-normal.woff2','fonts/barlow-latin-600-normal.woff2','fonts/barlow-semi-condensed-latin-600-normal.woff2'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(SHELL.map(function(u){return new Request(u,{cache:'reload'})}));
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(names){
    return Promise.all(names.filter(function(n){
      return n.indexOf(APP+'-shell-')===0&&n!==CACHE;
    }).map(function(n){return caches.delete(n)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  var page=e.request.mode==='navigate',key=page?'index.html':e.request;
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(key,{ignoreSearch:true}).then(function(hit){
      var net=fetch(new Request(page?'index.html':e.request,{cache:'no-cache'})).then(function(r){
        if(!r.ok)return r;
        return c.put(key,r.clone()).then(function(){return r});
      });
      if(hit){e.waitUntil(net.catch(function(){}));return hit}
      return net;
    });
  }));
});
