(function(){
'use strict';
var CATS={net:'مسح الشبكات ومراقبتها',pass:'كلمات المرور والأسرار',enc:'التشفير والخصوصية',endpoint:'حماية الأجهزة ومكافحة الفيروسات',siem:'تحليل السجلات وSIEM',web:'اختبار تطبيقات الويب',vuln:'فحص الثغرات',forensics:'التحقيق الجنائي وتحليل البرمجيات الخبيثة',osint:'الاستخبارات من المصادر المفتوحة',mobile:'أمن الموبايل',phish:'التصيد والبريد',backup:'النسخ الاحتياطي',harden:'التقوية وقوائم الامتثال',learn:'التعلم والمعامل'};
var PLAT={w:'ويندوز',l:'لينكس',m:'ماك',a:'أندرويد',web:'ويب'};
var LEVEL={b:'مبتدئ',t:'يحتاج سطر أوامر',s:'يحتاج خادماً'};
var LIC={oss:'مفتوح المصدر',free:'مجاني',tier:'طبقة مجانية'};
var STATUS={active:'نشط',slow:'تحديثاته قليلة',stale:'لم يُحدَّث منذ أكثر من سنتين',archived:'متوقف (أُرشف)'};
var data=[],sel={cat:{},plat:{},level:{},lic:{}},q='';
var $=function(id){return document.getElementById(id)};
function platsOf(t){return t.plat}
function norm(s){return (s||'').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')}
function textOf(t){return norm([t.name,t.id,t.desc,t.who,t.best,CATS[t.cat]].join(' '))}
function match(t,skip){
  if(skip!=='cat'&&any(sel.cat)&&!sel.cat[t.cat])return false;
  if(skip!=='plat'&&any(sel.plat)&&!platsOf(t).some(function(p){return sel.plat[p]}))return false;
  if(skip!=='level'&&any(sel.level)&&!sel.level[t.level])return false;
  if(skip!=='lic'&&any(sel.lic)&&!sel.lic[t.lic])return false;
  if(q){var n=norm(q).split(/\s+/).filter(Boolean);var tx=t._tx;for(var i=0;i<n.length;i++){if(tx.indexOf(n[i])<0)return false}}
  return true;
}
function any(o){for(var k in o){if(o[k])return true}return false}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function buildChips(id,key,map,order){
  var box=$(id);box.textContent='';
  order.forEach(function(k){
    var b=el('button','chip');b.type='button';b.setAttribute('aria-pressed','false');b.dataset.key=key;b.dataset.val=k;
    var l=el('span','l');var lb=document.createElement('bdi');lb.textContent=map[k];l.appendChild(lb);b.appendChild(l);b.appendChild(el('span','n','0'));
    b.addEventListener('click',function(){sel[key][k]=!sel[key][k];render()});
    box.appendChild(b);
  });
}
function counts(key,vals,get){
  var c={};vals.forEach(function(v){c[v]=0});
  data.forEach(function(t){if(match(t,key)){get(t).forEach(function(v){if(c[v]!=null)c[v]++})}});return c;
}
function updateChips(){
  var specs=[['cat',Object.keys(CATS),function(t){return [t.cat]}],['plat',['w','l','m','a','web'],platsOf],['level',['b','t','s'],function(t){return [t.level]}],['lic',['oss','free','tier'],function(t){return [t.lic]}]];
  specs.forEach(function(s){
    var c=counts(s[0],s[1],s[2]);
    document.querySelectorAll('.chip[data-key="'+s[0]+'"]').forEach(function(b){
      var v=b.dataset.val;b.querySelector('.n').textContent=c[v];
      b.setAttribute('aria-pressed',sel[s[0]][v]?'true':'false');
      b.dataset.zero=c[v]===0?'true':'false';
      b.setAttribute('aria-label',b.querySelector('.l').textContent+'، '+c[v]+' أداة');
    });
  });
}
function card(t){
  var c=el('article','card');c.id='tool-'+t.id;
  var h=el('h3');var bd=document.createElement('bdi');bd.textContent=t.name;h.appendChild(bd);c.appendChild(h);
  var bs=el('div','badges');
  bs.appendChild(el('span','b lic',LIC[t.lic]));
  bs.appendChild(el('span','b',LEVEL[t.level]));
  platsOf(t).forEach(function(p){bs.appendChild(el('span','b',PLAT[p]))});
  if(t.status){var sp=el('span','b '+t.status,STATUS[t.status]);bs.appendChild(sp)}
  c.appendChild(bs);
  c.appendChild(el('p','desc',t.desc));
  c.appendChild(el('p','best','الأفضل في: '+t.best));
  c.appendChild(el('p','meta','مناسبة لـ: '+t.who));
  if(t.status==='archived')c.appendChild(el('p','warnline','تنبيه: أرشف مالك المستودع المشروع وأصبح للقراءة فقط. لا تعتمد عليه دون التأكد من بديل.'));
  if(t.status==='stale')c.appendChild(el('p','warnline','تنبيه: آخر تعديل في المستودع كان في '+t.updated+'. الأفضل البحث عن بديل نشط.'));
  if(t.status==='slow')c.appendChild(el('p','warnline','آخر تعديل في المستودع: '+t.updated+'.'));
  var a=el('a','link','الموقع الرسمي');a.href=t.url;a.target='_blank';a.rel='noopener noreferrer';
  a.setAttribute('aria-label','الموقع الرسمي لأداة '+t.name+' (يفتح في نافذة جديدة)');
  c.appendChild(a);
  c.appendChild(el('p','url',t.url.replace(/^https?:\/\//,'')));
  return c;
}
function render(){
  var list=data.filter(function(t){return match(t)});
  var res=$('results');res.textContent='';
  Object.keys(CATS).forEach(function(k){
    var items=list.filter(function(t){return t.cat===k});if(!items.length)return;
    var g=el('section','group');var h=el('h2',null,CATS[k]+' ');h.appendChild(el('span',null,'('+items.length+')'));g.appendChild(h);
    var grid=el('div','grid');items.forEach(function(t){grid.appendChild(card(t))});g.appendChild(grid);res.appendChild(g);
  });
  if(!list.length)res.appendChild(el('p','empty','لا توجد أدوات مطابقة. جرّب إزالة بعض عوامل التصفية.'));
  $('count').textContent='عرض '+list.length+' من '+data.length+' أداة';
  updateChips();
}
function init(d){
  data=d;data.forEach(function(t){t._tx=textOf(t)});
  buildChips('f-cat','cat',CATS,Object.keys(CATS));
  buildChips('f-plat','plat',PLAT,['w','l','m','a','web']);
  buildChips('f-level','level',LEVEL,['b','t','s']);
  buildChips('f-lic','lic',LIC,['oss','free','tier']);
  $('q').addEventListener('input',function(e){q=e.target.value.trim();render()});
  $('reset').addEventListener('click',function(){sel={cat:{},plat:{},level:{},lic:{}};q='';$('q').value='';render()});
  render();
  var m=/^#tool-(.+)$/.exec(location.hash);if(m){var e=document.getElementById('tool-'+m[1]);if(e){e.classList.add('hl');e.scrollIntoView();}}
}
fetch('data/tools.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(init).catch(function(){$('err').hidden=false;$('count').textContent=''});
})();
