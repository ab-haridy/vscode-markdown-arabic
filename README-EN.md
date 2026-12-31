# Arabic Markdown Preview

[العربية](README.md) · **English**

The Markdown preview in VS Code gets Arabic wrong when it is mixed with English and code. This extension corrects that same preview, so there is no other viewer to open and nothing to set up.

| Before | After |
| --- | --- |
| ![VS Code alone: the sentence and the table run from the left, and the equation is reversed](docs/images/before.png) | ![With the extension: every Arabic element starts from the right](docs/images/after.png) |

## What it corrects

- **Mixed sentences:** a sentence that is mostly Arabic starts from the right, even when its first word is `npm`.
- **Tables:** the first column is on the right, and each cell follows its own language. An alignment you wrote is kept.
- **Lists and quotes:** all the markers stay on one side, and the bar of a quote is on the right.
- **Code and maths in a sentence:** the dashes of `--force` and the power of `x²` stay in place.
- **Images:** an image with an Arabic alternative text is on the right, and text does not touch it.
- **Vowel marks:** taller lines, so the marks do not run into each other.

## What it adds

Things that GitHub shows and the built-in preview does not, in Arabic and in English:

- **Task lists:** `- [x]` as checkboxes.
- **Alerts** such as `> [!NOTE]`, with an icon, and an Arabic title when the text is Arabic.
- **Footnotes:** `[^1]`, with links both ways.

The rest of an English document stays as it was. The extension does not change your files or VS Code's, collects no data, and makes no network requests.

## Install

Install it from the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=ab-haridy.arabic-markdown-preview), or search for `Arabic Markdown Preview` on the Extensions page in VS Code. You need VS Code 1.145 or later.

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

## For developers

You need [Node](https://nodejs.org) in the version written in `.nvmrc`, and VS Code 1.145 or later.

```bash
nvm use
npm ci
npm test        # downloads VS Code the first time, about 340 MB, then opens it and checks the preview
npm run build   # builds arabic-markdown-preview.vsix
```

To try your own build in VS Code, open the `...` menu on the Extensions page, choose **Install from VSIX**, then pick the file. Open `samples/all-elements.md` and press `Cmd+Shift+V`, or `Ctrl+Shift+V` on Windows and Linux.

Documentation, in Arabic:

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

## License

[MIT](LICENSE). You may use, change and share the code, as long as the copyright notice stays with it.
