import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { openPreview, type Preview } from "./vscode.ts";

let preview: Preview;

before(
	async () => {
		preview = await openPreview("test/fixtures/sentences.md", "summary");
	},
	{ timeout: 180_000 },
);

after(() => preview?.close());

const RIGHT = [
	["h1", "Markdown بالعربية"],
	["p", "npm أداة"],
	["p", "npm ci يثبّت"],
	["p", "https://example.com رابط"],
	["p", "استخدم Visual"],
	["li", "[x] مهمة"],
	["li", "[ ] مهمة"],
	["blockquote > p", "[!WARNING]"],
	["p", ":smile:"],
	["pre", "كتلة كود"],
	["summary", "تفاصيل مخفية"],
];

const LEFT = [
	["p", "This English"],
	["p", "npm ci installs"],
	["li", "[x] Finished"],
	["li", "[ ] Open"],
	["blockquote > p", "[!NOTE]"],
	["pre", "const indented"],
	["pre", "// تعليق"],
	["summary", "Hidden details"],
	["summary", "اتجاه كتبه المؤلف"],
];

for (const [selector, text] of RIGHT) {
	test(`"${text}" starts from the right`, async () => {
		const line = await measure(selector, text);
		assert.equal(line.direction, "rtl", JSON.stringify(line));
		assert.ok(line.gapRight < line.gapLeft, JSON.stringify(line));
	});
}

for (const [selector, text] of LEFT) {
	test(`"${text}" starts from the left`, async () => {
		const line = await measure(selector, text);
		assert.equal(line.direction, "ltr", JSON.stringify(line));
		assert.ok(line.gapLeft < line.gapRight, JSON.stringify(line));
		assert.equal(line.marks, 0);
	});
}

test("the full stop of a sentence that starts with npm is on its left", async () => {
	const edges = await preview.frame.evaluate(() => {
		const text = [...document.querySelectorAll(".markdown-body p")].find((p) =>
			p.textContent?.includes("npm"),
		)?.lastChild;
		if (!text?.textContent) throw new Error("the sentence is missing");
		const left = (index: number) => {
			const range = document.createRange();
			range.setStart(text, index);
			range.setEnd(text, index + 1);
			return range.getBoundingClientRect().left;
		};
		return { npm: left(0), stop: left(text.textContent.length - 1) };
	});
	assert.ok(edges.stop < edges.npm, JSON.stringify(edges));
});

test("the bar of an Arabic alert is on the right", async () => {
	const width = await preview.frame
		.locator("blockquote", { hasText: "[!WARNING]" })
		.evaluate((quote) => getComputedStyle(quote).borderRightWidth);
	assert.equal(width, "5px");
});

test("the anchor of a heading does not change", async () => {
	const id = await preview.frame.locator("h1").getAttribute("id");
	assert.equal(id, "markdown-بالعربية-عينة");
});

for (const [alt, side] of [
	["منظر طبيعي", "right"],
	["شعار داخل رابط", "right"],
	["Landscape", "left"],
	["", "left"],
]) {
	test(`an image described as "${alt}" is on the ${side}`, async () => {
		const gaps = await preview.frame
			.locator(`.markdown-body p img[alt="${alt}"]`)
			.evaluate((image) => {
				const page = image.closest("p")?.getBoundingClientRect();
				if (!page) throw new Error("the image has no paragraph");
				const { left, right } = image.getBoundingClientRect();
				return { left: left - page.left, right: page.right - right };
			});
		const [near, far] =
			side === "right" ? [gaps.right, gaps.left] : [gaps.left, gaps.right];
		assert.ok(near < 2 && far > 2, JSON.stringify(gaps));
	});
}

function measure(selector: string, text: string) {
	return preview.frame.evaluate(
		([selector, text]) => {
			const element = [
				...document.querySelectorAll(`.markdown-body ${selector}`),
			].find((candidate) =>
				candidate.textContent?.replace("\u200f", "").trim().startsWith(text),
			);
			if (!element) throw new Error(`nothing starts with ${text}`);
			const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
			const words = document.createRange();
			let node = walker.nextNode();
			while (node && !/[^\s\u200f]/.test(node.textContent ?? ""))
				node = walker.nextNode();
			if (!node) throw new Error(`no words in ${text}`);
			words.selectNodeContents(node);
			const line = words.getBoundingClientRect();
			const box = element.getBoundingClientRect();
			return {
				direction: getComputedStyle(element).direction,
				gapLeft: line.left - box.left,
				gapRight: box.right - line.right,
				marks: element.querySelectorAll(".arabic-markdown-mark").length,
			};
		},
		[selector, text],
	);
}
