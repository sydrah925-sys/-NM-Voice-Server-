# خادم NM Voice Server

هذا الخادم مصمم ليتوافق مع تطبيق NM.apk الذي يفحص:
- GET /api/health
- POST /api/tts

## النشر على Render

1. أنشئ مستودع GitHub جديداً وارفع محتويات هذا المجلد إليه.
2. افتح https://render.com وسجّل الدخول.
3. اختر New ثم Web Service، واربط مستودع GitHub.
4. Runtime: Node.
5. Build Command: `npm install`
6. Start Command: `npm start`
7. أضف Environment Variables:
   - `OPENAI_API_KEY` = مفتاح API السري من منصة OpenAI
   - `OPENAI_TTS_MODEL` = `gpt-4o-mini-tts`
   - `ALLOWED_ORIGINS` = اتركه فارغاً حالياً إذا كان التطبيق Android فقط.
8. انشر الخدمة وانتظر حتى تصبح Live.

سيعطيك Render رابطاً مثل:
`https://اسم-الخدمة.onrender.com`

لا تكتب المثال أعلاه حرفياً. استخدم الرابط الحقيقي الذي يعطيك Render.

## ضبط التطبيق

في خانة «رابط خادم الصوت الآمن» ضع رابط الخدمة الأساسي فقط، مثلاً:
`https://اسم-الخدمة.onrender.com`

لا تضف `/api/health` ولا `/api/tts` ولا مفتاح API.

ثم اضغط «إعادة فحص الاتصال». يجب أن تظهر حالة الاتصال بنجاح.

## اختبار سريع

افتح:
`https://اسم-الخدمة.onrender.com/api/health`

يجب أن ترى JSON فيه:
- `"ok": true`
- `"configured": true`
- `"voices": [...]`

إذا كانت `configured` تساوي false، فمتغير OPENAI_API_KEY غير مضبوط.

## أمان مهم

- لا تضع مفتاح OpenAI داخل التطبيق أو في خانة رابط الخادم.
- لا ترسل المفتاح لأي شخص ولا ترفعه إلى GitHub.
- أضف المفتاح فقط في Environment Variables لدى Render.
- راقب استخدام API والإنفاق من لوحة OpenAI.

## ملاحظة التوافق

هذا الخادم يستخدم مسار Speech API الحالي كي يعمل مع نسخة التطبيق الموجودة. نماذج Speech API المذكورة حالياً معلن عن إيقافها في 6 يناير 2027؛ لذلك يلزم تحديث التطبيق والخادم إلى مسار Realtime قبل ذلك التاريخ إذا استمر المشروع.
