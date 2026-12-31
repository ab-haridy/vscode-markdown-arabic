# Arabic Markdown Preview

**العربية** · [English](README-EN.md)

إضافة VS Code تجعل معاينة Markdown المدمجة تعرض العربية عرضًا صحيحًا. لا تعدّل ملفات VS Code، ولا تجمع أي بيانات.

**الحالة:** قيد البناء، وغير منشورة بعد. تصلح الآن الجداول العربية: أول عمود على اليمين، والجدول عند حافة الصفحة اليمنى. وخط الاقتباس العربي على اليمين، ونقاط القائمة كلها في جهة واحدة يحددها أول بند. والجملة التي أغلبها عربي تبدأ من اليمين، ولو كان أولها كلمة إنجليزية. والصورة المنفردة ذات النص البديل العربي على اليمين. والكود والمعادلات داخل الجملة العربية معزولة عنها، فتبقى شرطتا `--force` في مكانهما.

## الإعدادات

| الإعداد | الافتراضي | ما يفعله |
| --- | --- | --- |
| `arabicMarkdownPreview.lineSpacing` | `true` | سطور أعلى للنص العربي، حتى لا يتداخل التشكيل بين السطور |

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

## About the author

<img align="left" width="96" height="96" src="https://github.com/ab-haridy.png?size=192" alt="Abdelrahman Haridy">

**Abdelrahman Haridy**<br>
Senior Software Developer · Riyadh, Saudi Arabia

<a href="https://www.linkedin.com/in/abhar/"><img alt="LinkedIn" src="https://img.shields.io/badge/LinkedIn-abhar-0A66C2"></a> <a href="https://github.com/ab-haridy"><img alt="GitHub" src="https://img.shields.io/badge/GitHub-ab--haridy-181717?logo=github"></a>

<br clear="left">

Abdelrahman has been building and shipping software since 2015: more than 70 digital projects for clients, employers and his own products.

- **Builds:** web applications and admin dashboards in Angular, React and Next.js, NestJS back ends, WordPress, and Arabic right-to-left interfaces, including front ends on the Saudi Digital Government Authority (DGA) design system.
- **At scale:** has led front-end work on large platforms, including a global healthcare company's medical site serving 19 countries.
- **Products:** his templates and Angular components on Envato have sold 125 times.
- **Teaches:** has taught tech skills at several Egyptian universities, trained web developers at Egypt's Information Technology Institute (ITI) from 2016 to 2019, and is listed among the Top 50 front-end mentors on ADPList.
