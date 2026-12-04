# /security/ : منظومة الأمان خطوة بخطوة
- index.html: المراحل التسع (data/system.json)
- assess.html + assess.js: تقييم 27 سؤالاً وتقرير قابل للطباعة/PDF وورقة عمل المستشار (الإجابات تُحفظ في المتصفح فقط)
- countries.html + countries.js: مقارنة الدول (data/countries.json، مبنية على دليل 200 شركة)
- tools.html + app.js: مكتبة 122 أداة (data/tools.json)
- data/link-check-2026-12-04.json: نتيجة فحص الروابط
No build step, no external requests. Serve over HTTP (fetch of JSON fails from file://). Preview: python3 -m http.server -d security
