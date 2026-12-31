const COMPACT = "arabic_markdown_compact";

/**
 * A style sheet cannot read settings. When the user turns the taller lines off, the page gets a
 * hidden element that switches the rule in styles/preview.css off.
 *
 * @template {import("./direction.js").MarkdownIt} T
 * @param {T} md
 * @param {() => boolean} isCompact
 * @returns {T}
 */
export function allowCompactLines(md, isCompact) {
	md.core.ruler.push(COMPACT, (state) => {
		if (isCompact()) state.tokens.push(new state.Token(COMPACT, "", 0));
	});
	md.renderer.rules[COMPACT] = () =>
		'<span class="arabic-markdown-compact" hidden></span>';
	return md;
}
