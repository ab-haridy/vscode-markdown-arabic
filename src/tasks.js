const TASK = "arabic_markdown_task";

/**
 * Draws "- [x]" as a box, as GitHub does. The preview shows it as text.
 *
 * The box is put in the item itself, not in its text, so it takes the place of the marker on the
 * side that the list runs from. It is only shown, because the preview does not write to the file.
 *
 * @template {import("./direction.js").MarkdownIt} T
 * @param {T} md
 * @param {() => boolean} isOn
 * @returns {T}
 */
export function drawTaskBoxes(md, isOn) {
	md.core.ruler.push(TASK, (state) => {
		if (!isOn()) return;
		const { tokens } = state;
		// From the end, because each box adds a token.
		for (let index = tokens.length - 1; index >= 2; index--) {
			const [item, paragraph, line] = tokens.slice(index - 2, index + 1);
			if (
				item.type !== "list_item_open" ||
				paragraph.type !== "paragraph_open" ||
				line.type !== "inline"
			)
				continue;
			const text = line.children?.[0];
			const box = text?.type === "text" && /^\[([ xX])\]\s+/.exec(text.content);
			// The source is checked too, because "\[x]" gives the same text.
			if (!box || !line.content.startsWith(box[0].trimEnd())) continue;
			text.content = text.content.slice(box[0].length);
			item.attrJoin("class", "arabic-markdown-task");
			const token = new state.Token(TASK, "input", 0);
			token.markup = box[1];
			tokens.splice(index - 1, 0, token);
		}
	});
	md.renderer.rules[TASK] = (
		/** @type {import("./direction.js").Token[]} */ tokens,
		/** @type {number} */ index,
	) =>
		`<input type="checkbox" class="arabic-markdown-box" disabled${
			tokens[index].markup === " " ? "" : " checked"
		}>`;
	return md;
}
