# Arabic Markdown Preview

إضافة VS Code تجعل معاينة Markdown المدمجة تعرض العربية عرضًا صحيحًا. لا تعدّل ملفات VS Code، ولا تجمع أي بيانات.

**الحالة:** قيد البناء، وغير منشورة بعد. تصلح الآن الجداول العربية: أول عمود على اليمين، والجدول عند حافة الصفحة اليمنى. وخط الاقتباس العربي على اليمين، ونقاط القائمة كلها في جهة واحدة يحددها أول بند. والجملة التي أغلبها عربي تبدأ من اليمين، ولو كان أولها كلمة إنجليزية.

## التشغيل محليًا

تحتاج [Node](https://nodejs.org) بالإصدار المكتوب في `.nvmrc`، وVS Code 1.145 أو أحدث.

```bash
nvm use
npm ci
npm test        # ينزّل VS Code أول مرة، نحو 340 ميجابايت، ثم يفتحه ويفحص المعاينة
npm run build   # يبني arabic-markdown-preview.vsix
```

لتجربتها في VS Code عندك: من قائمة `...` في صفحة الإضافات اختر **Install from VSIX**، ثم اختر الملف. افتح `samples/all-elements.md` واضغط `Cmd+Shift+V`، أو `Ctrl+Shift+V` على Windows وLinux.

## الوثائق

- [الخطة](PLAN.md) و[المهام](TASKS.md)
- [بنية المشروع](docs/architecture.md)
- [البحث](docs/research.md): عناصر Markdown والعيوب المقيسة والمنافسون
- [النشر والتراجع](docs/publishing.md)
