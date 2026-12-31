import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { openPreview, type Preview } from "./vscode.ts";

let preview: Preview;

before(
	async () => {
		preview = await openPreview("test/fixtures/inline.md", ".katex");
	},
	{ timeout: 180_000 },
);

after(() => preview?.close());

for (const [selector, text] of [
	["code", "--force"],
	["code", "npm run build -- --watch"],
	["code", ".env"],
	["code", "src/"],
	["code", "--save"],
	["code", "--global"],
	["kbd", "Ctrl+"],
	[".katex-html", "x2+y2"],
]) {
	test(`"${text}" reads from the left inside an Arabic block`, async () => {
		const letters = await lettersOf(selector, text);
		assert.equal(letters.map(({ letter }) => letter).join(""), text);
		const lefts = letters.map(({ left }) => left);
		assert.deepEqual(
			lefts,
			lefts.toSorted((a, b) => a - b),
			JSON.stringify(letters),
		);
	});
}

test("code with an Arabic name still reads from the right", async () => {
	const letters = await lettersOf("code", "قراءة()");
	const lefts = letters.map(({ left }) => left);
	assert.deepEqual(
		lefts,
		lefts.toSorted((a, b) => b - a),
		JSON.stringify(letters),
	);
});

test("the words around inline code keep their Arabic order", async () => {
	const [before, code, after] = await preview.frame
		.locator(".markdown-body p", { hasText: "بحذر" })
		.evaluate((sentence) =>
			[...sentence.childNodes].map((node) => {
				const range = document.createRange();
				range.selectNodeContents(node);
				return range.getBoundingClientRect().left;
			}),
		);
	assert.ok(before > code && code > after, `${before} ${code} ${after}`);
});

test("an English sentence looks the same with and without the style", async () => {
	const { count, withStyle, without } = await preview.frame
		.locator(".markdown-body p", { hasText: "with care" })
		.evaluate((sentence) => {
			const ours = [...document.styleSheets].filter((sheet) =>
				sheet.href?.endsWith("/styles/preview.css"),
			);
			// Measured from the sentence itself, because the Arabic blocks above it change height.
			const boxes = () => {
				const page = sentence.getBoundingClientRect();
				return [sentence, ...sentence.querySelectorAll("*")]
					.map((element) => element.getBoundingClientRect())
					.filter(({ width, height }) => width > 0 && height > 0)
					.map(({ left, top, width, height }) => [
						left - page.left,
						top - page.top,
						width,
						height,
					]);
			};
			const withStyle = boxes();
			for (const sheet of ours) sheet.disabled = true;
			const without = boxes();
			for (const sheet of ours) sheet.disabled = false;
			return { count: ours.length, withStyle, without };
		});
	assert.equal(count, 1);
	assert.deepEqual(withStyle, without);
});

/** The visible letters of the first match, in the order they are written. */
function lettersOf(selector: string, text: string) {
	return preview.frame.evaluate(
		([selector, text]) => {
			const element = [
				...document.querySelectorAll(`.markdown-body ${selector}`),
			].find(
				(candidate) =>
					candidate.textContent?.replace(/[\s\u200b]/g, "") ===
					text.replace(/\s/g, ""),
			);
			if (!element) throw new Error(`${text} is missing`);
			const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
			const letters: { letter: string; left: number }[] = [];
			while (walker.nextNode()) {
				const node = walker.currentNode;
				for (const [index, letter] of [...(node.textContent ?? "")].entries()) {
					const range = document.createRange();
					range.setStart(node, index);
					range.setEnd(node, index + 1);
					const { left, width } = range.getBoundingClientRect();
					if (width > 0 && letter !== "\u200b") letters.push({ letter, left });
				}
			}
			return letters;
		},
		[selector, text],
	);
}
