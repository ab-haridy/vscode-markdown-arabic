# Arabic Markdown Preview

**العربية** · [English](README-EN.md)

معاينة Markdown في VS Code تخطئ في عرض العربية حين تختلط بالإنجليزية والكود. هذه الإضافة تصلح المعاينة نفسها، فلا تفتح عارضًا آخر ولا تحتاج إعدادًا.

*Shows Arabic Markdown correctly in the built-in VS Code preview. [Read this page in English](README-EN.md).*

| قبل | بعد |
| --- | --- |
| ![معاينة VS Code وحدها: الجملة والجدول من اليسار، والمعادلة معكوسة](docs/images/before.png) | ![المعاينة مع الإضافة: كل العناصر العربية من اليمين](docs/images/after.png) |

## ما تصلحه

- **الجمل المختلطة:** الجملة التي أغلبها عربي تبدأ من اليمين، ولو كان أولها `npm`.
- **الجداول:** أول عمود على اليمين، وكل خلية تتبع لغتها. المحاذاة التي كتبتها تبقى.
- **القوائم والاقتباس:** النقاط كلها في جهة واحدة، وخط الاقتباس على اليمين.
- **الكود والمعادلات داخل الجملة:** تبقى شرطتا `--force` والأس في `x²` في مكانهما.
- **الصور:** الصورة ذات النص البديل العربي على اليمين، ولا يلتصق بها النص.
- **التشكيل:** سطور أعلى، فلا تتداخل الحركات.

## ما تضيفه

تعرض ما تعرضه GitHub ولا تعرضه المعاينة المدمجة، بالعربية والإنجليزية:

- **قوائم المهام** `- [x]` بمربعات.
- **التنبيهات** مثل `> [!NOTE]`، بأيقونة وبعنوان عربي في النص العربي.
- **الحواشي** `[^1]`، برابط ذهاب وعودة.

بقية المستند الإنجليزي تبقى كما هي. لا تعدّل الإضافة ملفاتك ولا ملفات VS Code، ولا تجمع أي بيانات، ولا تتصل بالشبكة.

## التثبيت

ثبّتها من [متجر VS Code](https://marketplace.visualstudio.com/items?itemName=ab-haridy.arabic-markdown-preview)، أو ابحث عن `Arabic Markdown Preview` في صفحة الإضافات داخل VS Code. تحتاج VS Code 1.145 أو أحدث.

## الاستعمال

التنسيق يعمل تلقائيًا بعد التثبيت. افتح ملف Markdown، ثم افتح معاينته بإحدى هذه الطرق:

- **في تبويب جديد:** `Cmd+Shift+V`، أو `Ctrl+Shift+V` على Windows وLinux.
- **بجانب الملف:** `Cmd+K` ثم `V`، أو `Ctrl+K` ثم `V`. تبقى المعاينة مفتوحة، وتتبع ملف Markdown الذي تنتقل إليه.
- **دائمًا، بلا اختصار:** أضف هذا إلى `settings.json`، فتُفتح ملفات Markdown كمعاينة مباشرة:

  ```json
  "workbench.editorAssociations": {
    "*.md": "vscode.markdown.preview.editor"
  }
  ```

  وللتعديل، انقر بالزر الأيمن على تبويب الملف واختر **Reopen Editor With…** ثم **Text Editor**.

## الإعدادات

| الإعداد | الافتراضي | ما يفعله |
| --- | --- | --- |
| `arabicMarkdownPreview.taskLists` | `true` | يعرض `- [x]` مربعًا. أغلقه إن كانت عندك إضافة أخرى تفعل ذلك |
| `arabicMarkdownPreview.alerts` | `true` | يعرض `> [!NOTE]` تنبيهًا ملونًا مثل GitHub. أغلقه إن كانت عندك إضافة أخرى تفعل ذلك |
| `arabicMarkdownPreview.footnotes` | `true` | يعرض `[^1]` حاشية في آخر الصفحة مثل GitHub. أغلقه إن كانت عندك إضافة أخرى تفعل ذلك |
| `arabicMarkdownPreview.lineSpacing` | `true` | سطور أعلى للنص العربي، حتى لا يتداخل التشكيل بين السطور |

## للمطورين

تحتاج [Node](https://nodejs.org) بالإصدار المكتوب في `.nvmrc`، وVS Code 1.145 أو أحدث.

```bash
nvm use
npm ci
npm test        # ينزّل VS Code أول مرة، نحو 340 ميجابايت، ثم يفتحه ويفحص المعاينة
npm run build   # يبني arabic-markdown-preview.vsix
```

لتجربة نسختك المبنية في VS Code: من قائمة `...` في صفحة الإضافات اختر **Install from VSIX**، ثم اختر الملف. افتح `samples/all-elements.md` واضغط `Cmd+Shift+V`، أو `Ctrl+Shift+V` على Windows وLinux.

الوثائق:

- [الخطة](PLAN.md) و[المهام](TASKS.md)
- [بنية المشروع](docs/architecture.md)
- [البحث](docs/research.md): عناصر Markdown والعيوب المقيسة والمنافسون
- [النشر والتراجع](docs/publishing.md)

## عن المؤلف

<img align="right" width="96" height="96" src="https://github.com/ab-haridy.png?size=192" alt="عبدالرحمن هريدي">

**عبدالرحمن هريدي**<br>
مطور برمجيات أول · الرياض، المملكة العربية السعودية

<p dir="rtl"><a href="https://www.linkedin.com/in/abhar/"><img alt="LinkedIn" src="https://img.shields.io/badge/LinkedIn-abhar-0A66C2"></a> <a href="https://github.com/ab-haridy"><img alt="GitHub" src="https://img.shields.io/badge/GitHub-ab--haridy-181717?logo=github"></a></p>

<br clear="right">

يبني عبدالرحمن البرمجيات ويطلقها منذ 2015: أكثر من 70 مشروعًا رقميًا لعملاء وجهات عمل ولمنتجاته الخاصة.

- **يبني:** تطبيقات ويب ولوحات تحكم بـ Angular وReact وNext.js، وأنظمة خلفية بـ NestJS، ومواقع WordPress، وواجهات عربية من اليمين إلى اليسار، منها واجهات على نظام التصميم لهيئة الحكومة الرقمية السعودية (DGA).
- **على نطاق واسع:** قاد تطوير الواجهات في منصات كبيرة، منها الموقع الطبي لشركة رعاية صحية عالمية يخدم 19 دولة.
- **المنتجات:** بيعت قوالبه ومكونات Angular التي طوّرها على Envato ‏125 مرة.
- **يعلّم:** درّس المهارات التقنية في عدة جامعات مصرية، ودرّب مطوري الويب في معهد تكنولوجيا المعلومات (ITI) بمصر من 2016 إلى 2019، وهو ضمن قائمة أفضل 50 مرشدًا في تطوير الواجهات على ADPList.

## الرخصة

[MIT](LICENSE). لك أن تستعمل الكود وتعدّله وتنشره، بشرط أن يبقى إشعار الحقوق معه.
