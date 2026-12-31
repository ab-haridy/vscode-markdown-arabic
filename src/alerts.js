import { readsFromRight } from "./direction.js";

const TITLE = "arabic_markdown_alert_title";

/** The five kinds that GitHub knows, with the title in English and in Arabic. */
const KINDS = new Map([
	["note", ["Note", "ملاحظة"]],
	["tip", ["Tip", "نصيحة"]],
	["important", ["Important", "مهم"]],
	["warning", ["Warning", "تحذير"]],
	["caution", ["Caution", "خطر"]],
]);

/**
 * Draws a quote that starts with a line like "[!NOTE]" as an alert, by the rules of GitHub: the
 * line holds nothing else, something follows it, and the quote is not inside another block.
 *
 * @template {import("./direction.js").MarkdownIt} T
 * @param {T} md
 * @param {() => boolean} isOn
 * @returns {T}
 */
export function drawAlerts(md, isOn) {
	md.core.ruler.push(TITLE, (state) => {
		if (!isOn()) return;
		const { tokens } = state;
		// From the end, because each title changes the number of tokens.
		for (let index = tokens.length - 1; index >= 0; index--) {
			const [quote, paragraph, line] = tokens.slice(index, index + 3);
			if (
				quote.type !== "blockquote_open" ||
				quote.level !== 0 ||
				paragraph.type !== "paragraph_open" ||
				!line.children
			)
				continue;
			const [name, lineBreak] = line.children;
			const kind = /^\[!([a-z]+)\]\s*$/i.exec(name?.content)?.[1].toLowerCase();
			const titles = kind && KINDS.get(kind);
			// The source is checked too, because "\[!NOTE]" gives the same text.
			if (!titles || !line.content.startsWith("[!")) continue;
			const isAlone = line.children.length === 1;
			if (isAlone && tokens[index + 4]?.type === "blockquote_close") continue;
			if (!isAlone && !/^(soft|hard)break$/.test(lineBreak.type)) continue;

			// A line of its own is a whole paragraph: its opening, its text and its end.
			if (isAlone) tokens.splice(index + 1, 3);
			else line.children.splice(0, 2);
			const first = tokens.slice(index).find(({ type }) => type === "inline");
			const isArabic = readsFromRight(first?.children ?? []);
			const title = new state.Token(TITLE, "p", 0);
			title.content = titles[isArabic ? 1 : 0];
			title.markup = isArabic ? "rtl" : "ltr";
			tokens.splice(index + 1, 0, title);
			quote.attrJoin(
				"class",
				`arabic-markdown-alert arabic-markdown-alert-${kind}`,
			);
		}
	});
	md.renderer.rules[TITLE] = (
		/** @type {import("./direction.js").Token[]} */ tokens,
		/** @type {number} */ index,
	) =>
		`<p class="arabic-markdown-alert-title" dir="${tokens[index].markup}">${tokens[index].content}</p>\n`;
	return md;
}
