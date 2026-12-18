مشروع متجر باستخدام Node.js + MySQL فقط (بدون Express)

طريقة التشغيل:
1. تأكد أن MySQL يعمل.
2. افتح المجلد في VS Code.
3. استورد الملف ../Node_Express_Sql part 4/store_db.sql لإنشاء قاعدة store_db.
4. نفّذ: npm install
5. افتح db-config.js في مجلد Assignment 4 وعدّل user و password حسب إعدادات MySQL لديك.
6. نفّذ: npm start

الملفات:
- ../Node_Express_Sql part 4/store_db.sql: مخطط قاعدة store_db والبيانات الأساسية.
- db.js: إعداد اتصال MySQL باستخدام mysql2/promise.
- index.js: يضيف المورد والمنتجات وعملية بيع، ويعرض البيانات باستخدام SELECT و JOIN.

ملاحظة: هذا المشروع لا يستخدم Express ولا ينشئ REST API. إنه برنامج Node.js يتصل مباشرة بقاعدة بيانات MySQL.
المشروعان يستخدمان قاعدة store_db نفسها عبر إعداد مشترك في db-config.js.
كل تشغيل يضيف بيانات جديدة؛ استخدم قاعدة بيانات فارغة أو احذف بيانات التجربة قبل إعادة التشغيل.
