(function(){
'use strict';
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
Promise.all([fetch('data/system.json').then(function(r){return r.json()}),fetch('data/tools.json').then(function(r){return r.json()})]).then(function(r){
  var sys=r[0],tools={};r[1].forEach(function(t){tools[t.id]=t});
  var box=document.getElementById('stages');
  sys.stages.forEach(function(s,i){
    var d=el('details','stage');if(i===0)d.open=true;d.id='stage-'+s.id;
    var sm=el('summary');sm.appendChild(el('span','num',String(s.n)));
    var tt=el('span');tt.appendChild(el('span','t',s.title));tt.appendChild(el('span','g',s.goal));sm.appendChild(tt);d.appendChild(sm);
    var b=el('div','body');
    var a=el('div');a.appendChild(el('h4',null,'ما يفعله قطاع الأمن في هذه المرحلة'));a.appendChild(el('p',null,s.industry));b.appendChild(a);
    var c=el('div');c.appendChild(el('h4',null,'الضوابط الأساسية'));var u=el('ul');s.controls.forEach(function(x){u.appendChild(el('li',null,x))});c.appendChild(u);b.appendChild(c);
    var tl=el('div');tl.appendChild(el('h4',null,'أدوات مجانية لهذه المرحلة'));var ch=el('div','toolchips');
    s.tools.forEach(function(id){var t=tools[id];if(!t)return;var l=el('a',null,t.name);l.href='tools.html#tool-'+id;ch.appendChild(l)});
    tl.appendChild(ch);b.appendChild(tl);
    var h=el('div');h.appendChild(el('h4',null,'متى تحتاج مختصاً'));h.appendChild(el('p',null,s.hire));b.appendChild(h);
    d.appendChild(b);box.appendChild(d);
  });
  var m=/^#stage-(.+)$/.exec(location.hash);if(m){var e=document.getElementById('stage-'+m[1]);if(e){e.open=true;e.scrollIntoView()}}
}).catch(function(){document.getElementById('err').hidden=false});
})();
