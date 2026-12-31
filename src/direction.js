/**
 * The parts of markdown-it that this extension uses.
 * @typedef {{
 *   type: string, content: string, markup: string, level: number, block: boolean, meta: any,
 *   map: [number, number] | null, children: Token[] | null,
 *   attrJoin(name: string, value: string): void,
 *   attrSet(name: string, value: string): void,
 * }} Token
 * @typedef {{
 *   tokens: Token[], env: any,
 *   Token: new (type: string, tag: string, nesting: number) => Token,
 * }} State
 * @typedef {{
 *   src: string, env: any, md: MarkdownIt, parentType: string, blkIndent: number,
 *   bMarks: number[], eMarks: number[], tShift: number[], sCount: number[],
 *   push(type: string, tag: string, nesting: number): Token,
 * }} BlockState
 * @typedef {{
 *   src: string, env: any, pos: number, linkLevel: number,
 *   push(type: string, tag: string, nesting: number): Token,
 * }} InlineState
 * @typedef {(state: BlockState, start: number, end: number, silent: boolean) => boolean} BlockRule
 * @typedef {(state: InlineState, silent: boolean) => boolean} InlineRule
 * @typedef {{
 *   core: { ruler: { push(name: string, rule: (state: State) => void): void } },
 *   block: {
 *     ruler: { before(next: string, name: string, rule: BlockRule, options: { alt: string[] }): void },
 *     tokenize(state: BlockState, start: number, end: number): void,
 *   },
 *   inline: { ruler: { before(next: string, name: string, rule: InlineRule): void } },
 *   renderer: { rules: Record<string, unknown> },
 * }} MarkdownIt
 */

const MARK = "arabic_markdown_mark";

/** Text that is syntax, not words: a task box, the name of an alert, an emoji code. */
const SYNTAX = /^\[[ xX]\]|^\[![A-Za-z]+\]|:[a-z0-9_+-]+:/g;

/**
 * VS Code gives each block the direction of its first letter, so an Arabic sentence that starts
 * with "npm" runs from the left. An invisible right-to-left mark in front of it corrects that.
 * Only a block that starts in Latin letters and is mostly Arabic gets one.
 *
 * @template {MarkdownIt} T
 * @param {T} md
 * @returns {T}
 */
export function markArabicSentences(md) {
	md.core.ruler.push(MARK, (state) => {
		for (const token of state.tokens) {
			if (token.type === "inline" && token.children) {
				// The content stays empty, because VS Code builds heading anchors from it.
				if (needsMark(token.children) || isArabicImage(token.children))
					token.children.unshift(new state.Token(MARK, "", 0));
			} else if (token.type === "code_block") {
				if (isMostlyArabic(token.content))
					token.attrJoin("class", "arabic-markdown-code");
			} else if (token.type === "html_block") {
				token.content = directSummaries(token.content);
			}
		}
	});
	md.renderer.rules[MARK] = () =>
		'<span class="arabic-markdown-mark" aria-hidden="true">&rlm;</span>';
	return md;
}

/**
 * What the reader reads: no code, HTML or bare addresses.
 * @param {Token[]} children
 */
function words(children) {
	let text = "";
	let inAddress = false;
	for (const { type, markup, content } of children) {
		if (type === "link_open")
			inAddress = markup === "linkify" || markup === "autolink";
		else if (type === "link_close") inAddress = false;
		else if (type === "text" && !inAddress) text += content;
		else if (type === "softbreak" || type === "hardbreak") text += "\n";
	}
	return text;
}

/**
 * A block of images alone has no letters to take a direction from, so their alternative text
 * decides.
 * @param {Token[]} children
 */
function isArabicImage(children) {
	const alone = children.every(
		({ type, content }) =>
			/^(image|link_open|link_close|softbreak|hardbreak)$/.test(type) ||
			(type === "text" && !/\p{L}/u.test(content)),
	);
	const alt = children
		.filter(({ type }) => type === "image")
		.map(({ content }) => content);
	return alone && isMostlyArabic(alt.join(" "));
}

/**
 * The browser looks at every letter, code and addresses too, so the first one is taken from all
 * of them.
 * @param {Token[]} children
 */
function startsInArabic(children) {
	const all = children
		.filter(({ type }) => type !== "image" && type !== "html_inline")
		.map(({ content }) => content)
		.join("");
	return /^\P{L}*\p{Script=Arabic}/u.test(all);
}

/** @param {Token[]} children */
function needsMark(children) {
	return !startsInArabic(children) && isMostlyArabic(words(children));
}

/**
 * Whether a block runs from the right, with the help of a mark or without it.
 * @param {Token[]} children
 */
export function readsFromRight(children) {
	return startsInArabic(children) || isMostlyArabic(words(children));
}

/** @param {string} text */
function isMostlyArabic(text) {
	const plain = text.replace(SYNTAX, "");
	const arabic = plain.match(/(?=\p{L})\p{Script=Arabic}/gu)?.length ?? 0;
	const all = plain.match(/\p{L}/gu)?.length ?? 0;
	// A title like "Markdown بالعربية" has as many letters of each, and is Arabic.
	return arabic > 0 && arabic * 2 >= all;
}

/**
 * VS Code gives no direction to raw HTML, so a summary follows the first raw text of the page.
 * A direction that the author wrote is kept.
 * @param {string} html
 */
function directSummaries(html) {
	return html.replace(
		/<summary((?:\s[^>]*)?)>([\s\S]*?)<\/summary>/gi,
		(whole, attributes, inner) => {
			if (/\sdir\s*=/i.test(attributes)) return whole;
			const arabic = isMostlyArabic(inner.replace(/<[^>]*>/g, ""));
			return `<summary${attributes} dir="${arabic ? "rtl" : "auto"}">${inner}</summary>`;
		},
	);
}
