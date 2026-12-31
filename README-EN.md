# Arabic Markdown Preview

[العربية](README.md) · **English**

A VS Code extension that makes the built-in Markdown preview show Arabic correctly. It does not modify VS Code's files, and it collects no data.

**Status:** in development, not published yet. It currently fixes:

- **Tables:** the first column of an Arabic table is on the right, and the table sits at the right edge of the page.
- **Quotes and lists:** the bar of an Arabic quote is on the right. All the markers of a list stay on one side, which its first item decides.
- **Mixed sentences:** a sentence that is mostly Arabic starts from the right, even when its first word is English.
- **Images:** an image on its own line with an Arabic alternative text is on the right.
- **Inline code and maths:** they are isolated from the Arabic sentence around them, so the dashes of `--force` stay in place.
- **Task lists:** `- [x]` is shown as a checkbox, on the right in an Arabic list.
- **GitHub alerts:** `[!NOTE]` and the other four kinds are shown in colour with an icon, and with an Arabic title when the text is Arabic.
- **Footnotes:** `[^1]` links to its note at the end of the page, and the note links back.

## Usage

The formatting works on its own once the extension is installed. Open a Markdown file, then open its preview in one of these ways:

- **In a new tab:** `Cmd+Shift+V`, or `Ctrl+Shift+V` on Windows and Linux.
- **Beside the file:** `Cmd+K` then `V`, or `Ctrl+K` then `V`. The preview stays open and follows the Markdown file you switch to.
- **Always, with no shortcut:** add this to `settings.json`, and Markdown files open as a preview:

  ```json
  "workbench.editorAssociations": {
    "*.md": "vscode.markdown.preview.editor"
  }
  ```

  To edit a file, right-click its tab and choose **Reopen Editor With…**, then **Text Editor**.

## Settings

| Setting | Default | What it does |
| --- | --- | --- |
| `arabicMarkdownPreview.taskLists` | `true` | Shows `- [x]` as a checkbox. Turn it off if another extension does this |
| `arabicMarkdownPreview.alerts` | `true` | Shows `> [!NOTE]` as a coloured alert, as GitHub does. Turn it off if another extension does this |
| `arabicMarkdownPreview.footnotes` | `true` | Shows `[^1]` as a footnote at the end of the page, as GitHub does. Turn it off if another extension does this |
| `arabicMarkdownPreview.lineSpacing` | `true` | Taller lines for Arabic text, so vowel marks do not touch the line above or below |

## Run it locally

You need [Node](https://nodejs.org) in the version written in `.nvmrc`, and VS Code 1.145 or later.

```bash
nvm use
npm ci
npm test        # downloads VS Code the first time, about 340 MB, then opens it and checks the preview
npm run build   # builds arabic-markdown-preview.vsix
```

To try it in your own VS Code, open the `...` menu on the Extensions page, choose **Install from VSIX**, then pick the file. Open `samples/all-elements.md` and press `Cmd+Shift+V`, or `Ctrl+Shift+V` on Windows and Linux.

## Documentation

These pages are in Arabic.

- [Plan](PLAN.md) and [tasks](TASKS.md)
- [Architecture](docs/architecture.md)
- [Research](docs/research.md): Markdown elements, measured defects and competitors
- [Publishing and rollback](docs/publishing.md)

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
