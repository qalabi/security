(function(){
'use strict';
var CATS={net:'مسح الشبكات ومراقبتها',pass:'كلمات المرور والأسرار',enc:'التشفير والخصوصية',endpoint:'حماية الأجهزة ومكافحة الفيروسات',siem:'تحليل السجلات وSIEM',web:'اختبار تطبيقات الويب',vuln:'فحص الثغرات',forensics:'التحقيق الجنائي وتحليل البرمجيات الخبيثة',osint:'الاستخبارات من المصادر المفتوحة',mobile:'أمن الموبايل',phish:'التصيد والبريد',backup:'النسخ الاحتياطي',harden:'التقوية وقوائم الامتثال',learn:'التعلم والمعامل'};
var PLAT={w:'ويندوز',l:'لينكس',m:'ماك',a:'أندرويد',web:'ويب'};
var LEVEL={b:'مبتدئ',t:'يحتاج سطر أوامر',s:'يحتاج خادماً'};
var data=[],cat='all',q='';
var $=function(id){return document.getElementById(id)};
function norm(s){return (s||'').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function tabs(){
  var box=$('tabs');box.textContent='';
  [['all','الكل']].concat(Object.keys(CATS).map(function(k){return [k,CATS[k]]})).forEach(function(c){
    var b=el('button',c[0]===cat?'on':'',c[1]);b.type='button';b.setAttribute('aria-pressed',c[0]===cat?'true':'false');
    b.addEventListener('click',function(){cat=c[0];render()});box.appendChild(b);
  });
}
function card(t){
  var c=el('div','c');c.id='tool-'+t.id;
  var h=el('h2');var a=el('a',null,t.name);a.href=t.url;a.target='_blank';a.rel='noopener noreferrer';
  a.setAttribute('aria-label','الموقع الرسمي لأداة '+t.name+' (يفتح في نافذة جديدة)');h.appendChild(a);c.appendChild(h);
  var meta=[CATS[t.cat],LEVEL[t.level]].concat(t.plat.map(function(p){return PLAT[p]})).join(' · ');
  c.appendChild(el('small',null,meta));
  c.appendChild(el('p','d',t.desc));
  if(t.status==='archived')c.appendChild(el('p','w','تنبيه: أرشف مالك المستودع المشروع وأصبح للقراءة فقط. لا تعتمد عليه دون التأكد من بديل.'));
  if(t.status==='stale')c.appendChild(el('p','w','تنبيه: آخر تعديل في المستودع كان في '+t.updated+'. الأفضل البحث عن بديل نشط.'));
  return c;
}
function render(){
  tabs();
  var n=norm(q).split(/\s+/).filter(Boolean);
  var list=data.filter(function(t){
    if(cat!=='all'&&t.cat!==cat)return false;
    for(var i=0;i<n.length;i++){if(t._tx.indexOf(n[i])<0)return false}
    return true;
  });
  var res=$('results');res.textContent='';
  list.forEach(function(t){res.appendChild(card(t))});
  if(!list.length)res.appendChild(el('p','i','مفيش نتائج.'));
  $('count').textContent='عرض '+list.length+' من '+data.length+' أداة';
}
function init(d){
  data=d;data.forEach(function(t){t._tx=norm([t.name,t.id,t.desc,t.who,t.best,CATS[t.cat]].join(' '))});
  $('q').addEventListener('input',function(e){q=e.target.value.trim();render()});
  render();
  var m=/^#tool-(.+)$/.exec(location.hash);if(m){var e=document.getElementById('tool-'+m[1]);if(e){e.classList.add('hl');e.scrollIntoView();}}
}
fetch('data/tools.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(init).catch(function(){$('err').hidden=false;$('count').textContent=''});
})();
