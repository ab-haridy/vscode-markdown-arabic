import { readsFromRight } from "./direction.js";

const NAME = "arabic_markdown_footnote";
const REFERENCE = `${NAME}_reference`;
const RETURN = `${NAME}_return`;
const SECTION = `${NAME}_section`;

/**
 * @typedef {import("./direction.js").Token} Token
 * @typedef {{ number: number, count: number, body: Token[] }} Note
 */

/** @param {number} number @param {number} use */
const referenceId = (number, use) =>
	`fnref-${number}${use > 1 ? `-${use}` : ""}`;

/**
 * Footnotes by the rules of GitHub: "[^name]" in the text, and "[^name]: note" anywhere in the
 * file. They are numbered in the order they are first used, and a note that is not used is left
 * out.
 *
 * @template {import("./direction.js").MarkdownIt} T
 * @param {T} md
 * @param {() => boolean} isOn
 * @returns {T}
 */
export function drawFootnotes(md, isOn) {
	// Before links, because "[^1]: word" is also a link definition.
	md.block.ruler.before(
		"reference",
		NAME,
		(state, startLine, endLine, silent) => {
			const start = state.bMarks[startLine] + state.tShift[startLine];
			const label = /^\[\^([^\]\s]+)\]:[ \t]*/.exec(
				state.src.slice(start, state.eMarks[startLine]),
			);
			if (!label || state.sCount[startLine] - state.blkIndent >= 4)
				return false;
			if (!isOn()) return false;
			if (silent) return true;

			const name = label[1].toLowerCase();
			state.env[NAME] ??= new Set();
			state.env[NAME].add(name);
			state.push(`${NAME}_open`, "", 1).markup = name;

			// The note is read as a document of its own, whose lines are indented by four spaces.
			const { parentType, blkIndent } = state;
			const [mark, shift, indent] = [
				state.bMarks[startLine],
				state.tShift[startLine],
				state.sCount[startLine],
			];
			state.parentType = "root";
			state.blkIndent += 4;
			state.bMarks[startLine] = start + label[0].length;
			state.tShift[startLine] = 0;
			state.sCount[startLine] = state.blkIndent;
			state.md.block.tokenize(state, startLine, endLine);
			state.bMarks[startLine] = mark;
			state.tShift[startLine] = shift;
			state.sCount[startLine] = indent;
			state.blkIndent = blkIndent;
			state.parentType = parentType;

			state.push(`${NAME}_close`, "", -1);
			return true;
		},
		{ alt: ["paragraph", "reference"] },
	);

	md.inline.ruler.before("link", REFERENCE, (state, silent) => {
		if (!state.env[NAME] || state.linkLevel > 0) return false;
		const label = /^\[\^([^\]\s]+)\]/.exec(state.src.slice(state.pos));
		if (!label) return false;
		const name = label[1].toLowerCase();
		if (!state.env[NAME].has(name)) return false;
		if (!silent) state.push(REFERENCE, "", 0).markup = name;
		state.pos += label[0].length;
		return true;
	});

	md.core.ruler.push(NAME, (state) => {
		if (!state.env[NAME]) return;
		const { text, bodies } = takeOutNotes(state.tokens);
		state.tokens = text;
		const notes = numberNotes(text, bodies);
		if (notes.length > 0) text.push(...section(notes, state.Token));
	});

	/** @typedef {(tokens: Token[], index: number) => string} Rule */
	md.renderer.rules[REFERENCE] = /** @type {Rule} */ (
		(tokens, index) => {
			const { number, use } = tokens[index].meta;
			return `<sup class="arabic-markdown-footnote-reference"><a id="${referenceId(number, use)}" href="#fn-${number}">${number}</a></sup>`;
		}
	);
	md.renderer.rules[RETURN] = /** @type {Rule} */ (
		(tokens, index) => {
			const { number, use, isArabic } = tokens[index].meta;
			// The arrow points back to where the line starts.
			return ` <a class="arabic-markdown-footnote-return" href="#${referenceId(number, use)}" aria-label="${
				isArabic ? "العودة إلى النص" : "Back to the text"
			}">${isArabic ? "↪" : "↩"}&#xFE0E;</a>`;
		}
	);
	md.renderer.rules[`${SECTION}_open`] = () =>
		'<section class="arabic-markdown-footnotes">\n';
	md.renderer.rules[`${SECTION}_close`] = () => "</section>\n";
	return md;
}

/**
 * Splits the notes from the text around them. A name that is defined twice keeps its first note.
 * @param {Token[]} tokens
 */
function takeOutNotes(tokens) {
	/** @type {Token[]} */
	const text = [];
	/** @type {Map<string, Token[]>} */
	const bodies = new Map();
	const open = [text];
	for (const token of tokens) {
		if (token.type === `${NAME}_open`) {
			/** @type {Token[]} */
			const body = [];
			if (!bodies.has(token.markup)) bodies.set(token.markup, body);
			open.push(body);
		} else if (token.type === `${NAME}_close`) open.pop();
		else open[open.length - 1].push(token);
	}
	return { text, bodies };
}

/**
 * Numbers the notes in the order of their first use. A note can use another one, so the list grows
 * while it is read.
 * @param {Token[]} text
 * @param {Map<string, Token[]>} bodies
 */
function numberNotes(text, bodies) {
	/** @type {Map<string, Note>} */
	const notes = new Map();
	/** @param {Token[]} tokens */
	const read = (tokens) => {
		for (const token of tokens.flatMap(({ children }) => children ?? [])) {
			if (token.type !== REFERENCE) continue;
			let note = notes.get(token.markup);
			if (!note) {
				const body = bodies.get(token.markup) ?? [];
				note = { number: notes.size + 1, count: 0, body };
				notes.set(token.markup, note);
			}
			note.count++;
			token.meta = { number: note.number, use: note.count };
		}
	};
	read(text);
	for (const { body } of notes.values()) read(body);
	return [...notes.values()];
}

/**
 * The list of notes at the end of the page. It is an ordinary list, so the rules for the side of
 * its numbers in styles/preview.css apply to it.
 * @param {Note[]} notes
 * @param {new (type: string, tag: string, nesting: number) => Token} Token
 */
function section(notes, Token) {
	/** @param {string} type @param {string} tag @param {number} nesting */
	const block = (type, tag, nesting) => {
		const token = new Token(type, tag, nesting);
		token.block = true;
		if (nesting === 1) token.attrSet("dir", "auto");
		return token;
	};
	const tokens = [
		new Token(`${SECTION}_open`, "", 1),
		block("ordered_list_open", "ol", 1),
	];
	for (const { number, count, body } of notes) {
		const item = block("list_item_open", "li", 1);
		item.attrSet("id", `fn-${number}`);
		for (const token of body) {
			// VS Code scrolls by line numbers, which must grow down the page. These would not.
			if (token.map && token.type !== "inline") token.attrSet("dir", "auto");
			token.map = null;
		}
		if (body.at(-1)?.type !== "paragraph_close") {
			const line = new Token("inline", "", 0);
			line.children = [];
			body.push(
				block("paragraph_open", "p", 1),
				line,
				block("paragraph_close", "p", -1),
			);
		}
		const last = body.at(-2)?.children ?? [];
		const first = body.find(({ children }) => children)?.children ?? [];
		const isArabic = readsFromRight(first);
		for (let use = 1; use <= count; use++) {
			const back = new Token(RETURN, "", 0);
			back.meta = { number, use, isArabic };
			last.push(back);
		}
		tokens.push(item, ...body, block("list_item_close", "li", -1));
	}
	tokens.push(
		block("ordered_list_close", "ol", -1),
		new Token(`${SECTION}_close`, "", -1),
	);
	return tokens;
}
