import { readsFromRight } from "./direction.js";

const TITLE = "arabic_markdown_alert_title";

/** The five kinds that GitHub knows: the title in English and in Arabic, and the lines of the icon. */
const KINDS = new Map([
	[
		"note",
		[
			"Note",
			"ملاحظة",
			'<circle cx="8" cy="8" r="6.5"/><path d="M8 7.5v3.75M8 4.75v.01"/>',
		],
	],
	[
		"tip",
		[
			"Tip",
			"نصيحة",
			'<path d="M6 11.5c0-1.6-2.25-2.4-2.25-5.25a4.25 4.25 0 0 1 8.5 0c0 2.85-2.25 3.65-2.25 5.25zM6.5 14.25h3"/>',
		],
	],
	[
		"important",
		[
			"Important",
			"مهم",
			'<path d="M2 2.5h12v8.75H8.5L5.25 14v-2.75H2zM8 4.75v2.5M8 9.25v.01"/>',
		],
	],
	[
		"warning",
		[
			"Warning",
			"تحذير",
			'<path d="M8 2 14.5 13.5h-13zM8 6.5V9.5M8 11.5v.01"/>',
		],
	],
	[
		"caution",
		[
			"Caution",
			"خطر",
			'<path d="M5.25 1.5h5.5l3.75 3.75v5.5l-3.75 3.75h-5.5L1.5 10.75v-5.5zM8 4.75v3.75M8 11v.01"/>',
		],
	],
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
			const known = kind && KINDS.get(kind);
			// The source is checked too, because "\[!NOTE]" gives the same text.
			if (!known || !line.content.startsWith("[!")) continue;
			const isAlone = line.children.length === 1;
			if (isAlone && tokens[index + 4]?.type === "blockquote_close") continue;
			if (!isAlone && !/^(soft|hard)break$/.test(lineBreak.type)) continue;

			// A line of its own is a whole paragraph: its opening, its text and its end.
			if (isAlone) tokens.splice(index + 1, 3);
			else line.children.splice(0, 2);
			const first = tokens.slice(index).find(({ type }) => type === "inline");
			const isArabic = readsFromRight(first?.children ?? []);
			const title = new state.Token(TITLE, "p", 0);
			const [english, arabic, icon] = known;
			title.content = isArabic ? arabic : english;
			title.meta = { icon };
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
	) => {
		const { markup, content, meta } = tokens[index];
		return `<p class="arabic-markdown-alert-title" dir="${markup}"><svg viewBox="0 0 16 16" aria-hidden="true">${meta.icon}</svg>${content}</p>\n`;
	};
	return md;
}
