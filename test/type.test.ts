import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { openPreview, type Preview } from "./vscode.ts";

const FILE = "test/fixtures/type.md";
const SETTING = "arabicMarkdownPreview.lineSpacing";

let preview: Preview;

before(
	async () => {
		preview = await openPreview(FILE, "table");
	},
	{ timeout: 180_000 },
);

after(() => preview?.close());

test("the vowel marks of every Arabic block fit in its line", async () => {
	const blocks = await measure();
	const arabic = blocks.filter(({ direction }) => direction === "rtl");
	assert.ok(arabic.length >= 6, JSON.stringify(arabic));
	for (const block of arabic)
		assert.ok(block.ink <= block.lineHeight, JSON.stringify(block));
});

test("Arabic paragraphs, items and cells get taller lines", async () => {
	for (const { tag, direction, ratio } of await measure())
		if (direction === "rtl" && !tag.startsWith("H"))
			assert.equal(ratio, 1.8, tag);
});

test("English blocks keep the line height of VS Code", async () => {
	for (const { tag, text, ratio } of await measure())
		if (/^(An English|English heading)/.test(text))
			assert.equal(ratio, tag === "H2" ? 1.25 : 1.6, text);
});

test("the setting turns the taller lines off, and on again", async () => {
	await preview.configure({ [SETTING]: false });
	await waitForParagraph(1.6);
	for (const { tag, ratio } of await measure())
		assert.equal(ratio, tag.startsWith("H") ? 1.25 : 1.6, tag);
	await preview.configure({});
	await waitForParagraph(1.8);
});

test("a taller line that the user chose is kept", async () => {
	await preview.configure({ "markdown.preview.lineHeight": 2.5 });
	await waitForParagraph(2.5);
	for (const { tag, ratio } of await measure())
		if (!tag.startsWith("H")) assert.equal(ratio, 2.5, tag);
});

/** The preview follows a changed setting a moment later. */
async function waitForParagraph(ratio: number) {
	const deadline = Date.now() + 15_000;
	let last: number | undefined;
	while (Date.now() < deadline) {
		await preview.refresh();
		// The page can be replaced between the two calls. The next round finds the new one.
		const blocks = await measure().catch(() => []);
		last = blocks.find(({ tag }) => tag === "P")?.ratio;
		if (last === ratio) return;
		await new Promise((done) => setTimeout(done, 100));
	}
	assert.fail(`the line height stayed ${last} instead of ${ratio}`);
}

function measure() {
	return preview.frame.evaluate(() => {
		const pen = document.createElement("canvas").getContext("2d");
		if (!pen) throw new Error("no canvas");
		return [
			...document.querySelectorAll(".markdown-body :is(h1, h2, p, li, th, td)"),
		].map((element) => {
			const style = getComputedStyle(element);
			pen.font = style.font;
			const text = element.textContent?.trim() ?? "";
			const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } =
				pen.measureText(text);
			const lineHeight = Number.parseFloat(style.lineHeight);
			return {
				tag: element.tagName,
				text,
				direction: element.matches(":dir(rtl)") ? "rtl" : "ltr",
				ink: up + down,
				lineHeight,
				ratio:
					Math.round((lineHeight / Number.parseFloat(style.fontSize)) * 100) /
					100,
			};
		});
	});
}
