(function(){
'use strict';
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
Promise.all([fetch('data/countries.json').then(function(r){return r.json()}),fetch('data/system.json').then(function(r){return r.json()})]).then(function(r){
  var d=r[0],st={};r[1].stages.forEach(function(s){st[s.id]=s});
  var cv=document.getElementById('covtext');
  cv.appendChild(el('p',null,'غطّت الصفحة '+d.countries.length+' مجموعات دول فيها الثقل الفعلي للصناعة في الدليل: '+d.countries.map(function(c){return c.name}).join('، ')+'. هذه المجموعات تضم '+d.covered_companies+' شركة من '+d.total+' في الدليل.'));
  cv.appendChild(el('p',null,'لم تُغطَّ '+d.other_countries+' دولة أخرى في الدليل لأن لكل منها ثلاث شركات أو أقل (مثل سنغافورة وروسيا والبرازيل وجنوب أفريقيا واليابان وكوريا)، فلا تكفي للمقارنة. الشركات ثنائية المنشأ تُحسب في البلدين. التفاصيل لكل دولة تعرض من 2 إلى 4 شركات فقط، وليست كل شركات الدولة.'));
  var nav=document.getElementById('nav-c'),list=document.getElementById('list');
  function stageLinks(ids){var w=el('span','toolchips');ids.forEach(function(i){var a=el('a',null,st[i].title);a.href='index.html#stage-'+i;w.appendChild(a)});return w}
  d.countries.forEach(function(c){
    var a=el('a',null,c.name);a.href='#c-'+c.id;nav.appendChild(a);
    var sec=el('section','panel');sec.id='c-'+c.id;
    sec.appendChild(el('h2','h2',c.name+' ('+c.count+' شركة في الدليل)'));
    var g=el('div','grid');
    c.companies.forEach(function(x){
      var k=el('article','card');k.appendChild(el('h3',null,x.name));
      var b=el('div','badges');b.appendChild(el('span','b',x.segment));k.appendChild(b);
      k.appendChild(el('p','meta','تبيع: '+x.sells));
      k.appendChild(el('p','desc','الميزة: '+x.pros));
      k.appendChild(el('p','warnline','العيب: '+x.cons));
      var a2=el('a','link','الموقع الرسمي');a2.href=x.url;a2.target='_blank';a2.rel='noopener noreferrer';a2.setAttribute('aria-label','الموقع الرسمي لـ '+x.name+' (يفتح في نافذة جديدة)');k.appendChild(a2);
      k.appendChild(el('p','url',x.url.replace(/^https?:\/\//,'')));g.appendChild(k)});
    sec.appendChild(g);
    var t=el('div','stage body');t.style.padding='12px 0 0';
    var h=el('h4',null,'ما أخذه النظام من قوتها');h.style.cssText='margin:6px 0;color:var(--acc)';t.appendChild(h);
    var u=el('ul');c.takes.forEach(function(x){var li=el('li',null,x.t+' ');li.appendChild(stageLinks(x.stages));u.appendChild(li)});t.appendChild(u);
    var h2=el('h4',null,'كيف يغطي النظام ضعفها');h2.style.cssText='margin:10px 0 6px;color:var(--acc)';t.appendChild(h2);
    var u2=el('ul');c.covers.forEach(function(x){var li=el('li');li.appendChild(el('strong',null,x.weak+': '));li.appendChild(document.createTextNode(x.how+' '));li.appendChild(stageLinks(x.stages));u2.appendChild(li)});t.appendChild(u2);
    sec.appendChild(t);list.appendChild(sec);
  });
  if(location.hash){var e=document.getElementById(location.hash.slice(1));if(e)e.scrollIntoView()}
}).catch(function(){document.getElementById('err').hidden=false});
})();
