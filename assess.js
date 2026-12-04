(function(){
'use strict';
var KEY='qalabi-security-assess-v1',sys,tools={},ans={},meta={},notes={};
var OPT=[['2','نعم'],['1','جزئياً'],['0','لا'],['na','لا ينطبق']];
var ALBL={'2':'نعم','1':'جزئياً','0':'لا','na':'لا ينطبق'};
function $(i){return document.getElementById(i)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function save(){try{localStorage.setItem(KEY,JSON.stringify({meta:meta,ans:ans,notes:notes}))}catch(e){}}
function load(){try{var d=JSON.parse(localStorage.getItem(KEY)||'null');if(d){meta=d.meta||{};ans=d.ans||{};notes=d.notes||{}}}catch(e){}}
function applyMeta(){['org','assessor','date','scope'].forEach(function(k){$(k).value=meta[k]||''})}
function build(){
  var box=$('qs');box.textContent='';
  sys.stages.forEach(function(s){
    var sec=el('section','panel qstage');sec.appendChild(el('h2',null,s.n+'. '+s.title));
    sys.questions.filter(function(q){return q.stage===s.id}).forEach(function(q){
      var f=el('fieldset','q');f.appendChild(el('legend',null,q.q));
      var o=el('div','opts');
      OPT.forEach(function(p){var l=el('label');var i=document.createElement('input');i.type='radio';i.name=q.id;i.value=p[0];i.checked=ans[q.id]===p[0];
        i.addEventListener('change',function(){ans[q.id]=p[0];save();progress()});l.appendChild(i);l.appendChild(el('span',null,p[1]));o.appendChild(l)});
      f.appendChild(o);
      var n=el('label','q-note','ملاحظة (اختياري)');var inp=document.createElement('input');inp.type='text';inp.value=notes[q.id]||'';
      inp.addEventListener('input',function(){notes[q.id]=inp.value;save()});n.appendChild(inp);f.appendChild(n);
      sec.appendChild(f);
    });
    box.appendChild(sec);
  });
  progress();
}
function progress(){var n=Object.keys(ans).filter(function(k){return ans[k]!=null}).length;$('msg').textContent='تمت الإجابة على '+n+' من '+sys.questions.length+' سؤالاً'}
function score(){
  var st={},tot=0,max=0;
  sys.stages.forEach(function(s){st[s.id]={s:s,got:0,max:0,answered:0,total:0}});
  sys.questions.forEach(function(q){var r=st[q.stage];r.total++;var a=ans[q.id];if(a==null)return;r.answered++;if(a==='na')return;r.got+=(+a)/2*q.w;r.max+=q.w});
  sys.stages.forEach(function(s){var r=st[s.id];r.pct=r.max?Math.round(r.got/r.max*100):null;tot+=r.got;max+=r.max});
  return {st:st,pct:max?Math.round(tot/max*100):null};
}
function lvl(p){if(p==null)return['لا توجد بيانات',''];if(p<40)return['ضعيف: ابدأ بالأساسيات','low'];if(p<70)return['متوسط: توجد فجوات واضحة','mid'];return['جيد: حافظ عليه وحسّنه','']}
function bar(p){var b=el('div','bar '+lvl(p)[1]);var i=el('i');i.style.width=(p||0)+'%';b.appendChild(i);b.setAttribute('role','img');b.setAttribute('aria-label',(p==null?'لا بيانات':p+'%'));return b}
function gaps(){
  var out=[];
  sys.questions.forEach(function(q){var a=ans[q.id];if(a==null||a==='na'||a==='2')return;
    var days=(q.w===3&&a==='0')?30:((q.w===3&&a==='1')||(q.w===2&&a==='0'))?60:90;
    out.push({q:q,a:a,days:days});});
  out.sort(function(x,y){return x.days-y.days||y.q.w-x.q.w||sys.questions.indexOf(x.q)-sys.questions.indexOf(y.q)});
  return out;
}
function stageOf(id){return sys.stages.filter(function(s){return s.id===id})[0]}
function table(heads,rows){var w=el('div','tblwrap'),t=el('table','tbl'),th=el('thead'),tr=el('tr');heads.forEach(function(h){var c=el('th',null,h);c.scope='col';tr.appendChild(c)});th.appendChild(tr);t.appendChild(th);
  var tb=el('tbody');rows.forEach(function(r){var tr=el('tr');r.forEach(function(c,j){var td=el('td',null,c);td.setAttribute('data-label',heads[j]);tr.appendChild(td)});tb.appendChild(tr)});t.appendChild(tb);w.appendChild(t);return w}
function report(){
  collectMeta();
  var R=$('report');R.textContent='';R.hidden=false;
  var sc=score(),g=gaps(),answered=Object.keys(ans).length;
  var rep=el('div','rep');
  rep.appendChild(el('h2',null,'تقرير التقييم الذاتي لأمن المعلومات'));
  var kv=el('div','kv');
  [['المؤسسة',meta.org||'غير مذكورة'],['المُقيِّم',meta.assessor||'غير مذكور'],['التاريخ',meta.date||'غير مذكور'],['النطاق',meta.scope||'غير مذكور'],['الأسئلة المجاب عنها',answered+' من '+sys.questions.length]].forEach(function(p){var d=el('div');d.appendChild(el('span',null,p[0]+': '));d.appendChild(el('b',null,p[1]));kv.appendChild(d)});
  rep.appendChild(kv);
  rep.appendChild(el('h3',null,'الخلاصة'));
  var sd=el('div','score');sd.appendChild(el('span','big',sc.pct==null?'-':sc.pct+'%'));sd.appendChild(bar(sc.pct));sd.appendChild(el('span',null,lvl(sc.pct)[0]));rep.appendChild(sd);
  var weak=sys.stages.filter(function(s){return sc.st[s.id].pct!=null}).sort(function(a,b){return sc.st[a.id].pct-sc.st[b.id].pct}).slice(0,3);
  if(weak.length)rep.appendChild(el('p',null,'أضعف المراحل: '+weak.map(function(s){return s.title+' ('+sc.st[s.id].pct+'%)'}).join('، ')+'.'));
  if(answered<sys.questions.length)rep.appendChild(el('p',null,'تنبيه: لم يُجَب عن '+(sys.questions.length-answered)+' سؤالاً، وهي مستبعدة من الدرجة.'));
  rep.appendChild(el('h3',null,'الدرجة لكل مرحلة'));
  sys.stages.forEach(function(s){var r=sc.st[s.id];var row=el('div','srow');row.appendChild(el('span',null,s.n+'. '+s.title));row.appendChild(bar(r.pct));row.appendChild(el('span',null,r.pct==null?'-':r.pct+'%'));rep.appendChild(row)});
  rep.appendChild(el('h3',null,'خطة العمل المقترحة'));
  if(!g.length)rep.appendChild(el('p',null,'لا توجد فجوات ضمن الإجابات الحالية.'));
  else{
    var rows=g.map(function(x,i){var s=stageOf(x.q.stage);var tl=s.tools.slice(0,3).map(function(id){return tools[id]?tools[id].name:''}).filter(Boolean).join('، ');
      return [String(i+1),'خلال '+x.days+' يوماً',s.title,x.q.q+' ('+ALBL[x.a]+')',x.q.fix,tl]});
    rep.appendChild(table(['#','المهلة','المرحلة','الفجوة','الإجراء المقترح','أدوات مجانية للبدء'],rows));
  }
  rep.appendChild(el('h3',null,'ورقة عمل المستشار'));
  rep.appendChild(el('p','mut','للمتابعة بين العميل والمستشار: يملأ المسؤول والتاريخ والحالة يدوياً.'));
  var wrows=g.map(function(x){return [x.q.id.toUpperCase(),stageOf(x.q.stage).title,'وزن '+x.q.w,notes[x.q.id]||'','','','']});
  if(wrows.length)rep.appendChild(table(['المرجع','المرحلة','الأهمية','ملاحظة العميل','المسؤول','الموعد','الحالة'],wrows));
  var okn=sys.questions.filter(function(q){return notes[q.id]&&ans[q.id]==='2'});
  if(okn.length){rep.appendChild(el('h3',null,'ملاحظات على ضوابط مطبقة'));var u=el('ul');okn.forEach(function(q){u.appendChild(el('li',null,q.q+' : '+notes[q.id]))});rep.appendChild(u)}
  rep.appendChild(el('h3',null,'حدود هذا التقرير'));
  rep.appendChild(el('p',null,'هذا تقييم ذاتي يعتمد على إجابات المُقيِّم ولم يُتحقق منها فنياً. وهو ليس تدقيقاً مستقلاً ولا اختبار اختراق ولا شهادة امتثال لأي معيار. الدرجة تقدير لترتيب الأولويات فقط. الأدوات المقترحة مجانية أو مفتوحة المصدر وتحتاج إلى إعداد صحيح، وأي فحص يجب أن يكون على أنظمة تملكها أو بإذن مكتوب.'));
  var pr=el('p','noprint');var b=el('button','btn','طباعة أو حفظ PDF');b.type='button';b.addEventListener('click',function(){window.print()});pr.appendChild(b);rep.appendChild(pr);
  R.appendChild(rep);R.scrollIntoView();
  $('msg').textContent='تم إنشاء التقرير أسفل الصفحة';
}
function collectMeta(){['org','assessor','date','scope'].forEach(function(k){meta[k]=$(k).value.trim()});save()}
function init(r){
  sys=r[0];r[1].forEach(function(t){tools[t.id]=t});load();applyMeta();build();
  ['org','assessor','date','scope'].forEach(function(k){$(k).addEventListener('input',collectMeta)});
  $('make').addEventListener('click',report);
  $('export').addEventListener('click',function(){collectMeta();var b=new Blob([JSON.stringify({meta:meta,ans:ans,notes:notes},null,1)],{type:'application/json'});var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='security-assessment.json';document.body.appendChild(a);a.click();a.remove()});
  $('import').addEventListener('change',function(e){var f=e.target.files[0];if(!f)return;var fr=new FileReader();fr.onload=function(){try{var d=JSON.parse(fr.result);meta=d.meta||{};ans=d.ans||{};notes=d.notes||{};save();applyMeta();build();$('msg').textContent='تم استيراد الإجابات'}catch(x){$('msg').textContent='الملف غير صالح'}};fr.readAsText(f)});
  $('clear').addEventListener('click',function(){if(!confirm('مسح كل الإجابات؟'))return;ans={};notes={};meta={};save();applyMeta();build();$('report').hidden=true;$('report').textContent=''});
}
Promise.all([fetch('data/system.json').then(function(r){return r.json()}),fetch('data/tools.json').then(function(r){return r.json()})]).then(init).catch(function(){$('err').hidden=false});
})();
