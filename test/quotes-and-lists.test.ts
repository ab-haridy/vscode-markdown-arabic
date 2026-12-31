import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { openPreview, type Preview } from "./vscode.ts";

const QUOTES = { arabic: 0, nestedEnglish: 1, english: 2, startsWithList: 3 };

let preview: Preview;

before(
	async () => {
		preview = await openPreview(
			"test/fixtures/quotes-and-lists.md",
			"blockquote",
		);
	},
	{ timeout: 180_000 },
);

after(() => preview?.close());

test("the bar of an Arabic quote is on the right", async () => {
	for (const index of [QUOTES.arabic, QUOTES.startsWithList]) {
		const bar = await quote(index);
		assert.equal(bar.right, "5px", JSON.stringify(bar));
		assert.equal(bar.left, "0px", JSON.stringify(bar));
		assert.equal(bar.color, bar.themeColor);
	}
});

test("the bar of an English quote stays on the left", async () => {
	for (const index of [QUOTES.english, QUOTES.nestedEnglish]) {
		const bar = await quote(index);
		assert.equal(bar.left, "5px", JSON.stringify(bar));
		assert.equal(bar.right, "0px", JSON.stringify(bar));
	}
});

for (const text of ["بند عربي", "بند متباعد", "بند مرقم"]) {
	test(`every marker is on the right in the list of "${text}"`, async () => {
		for (const item of await items(text)) {
			assert.equal(item.markerSide, "rtl", JSON.stringify(item));
			assert.ok(Math.abs(item.gapRight) < 2, JSON.stringify(item));
		}
	});
}

test("every marker is on the left in a list that starts in English", async () => {
	for (const item of await items("English first")) {
		assert.equal(item.markerSide, "ltr", JSON.stringify(item));
		assert.ok(Math.abs(item.gapLeft) < 2, JSON.stringify(item));
	}
});

test("an English item in an Arabic list keeps its full stop at the end", async () => {
	const offsets = await preview.frame.evaluate(() => {
		const item = [...document.querySelectorAll(".markdown-body li")].find(
			(li) => li.textContent?.startsWith("English item."),
		);
		const text = item?.firstChild;
		if (!text) throw new Error("the English item is missing");
		const left = (index: number) => {
			const range = document.createRange();
			range.setStart(text, index);
			range.setEnd(text, index + 1);
			return range.getBoundingClientRect().left;
		};
		return { first: left(0), stop: left("English item".length) };
	});
	assert.ok(offsets.stop > offsets.first, JSON.stringify(offsets));
});

test("code, quotes and tables inside an Arabic list keep their own side", async () => {
	const styles = await preview.frame.evaluate(() =>
		[
			...document.querySelectorAll(
				".markdown-body li > :is(pre, blockquote, table)",
			),
		].map((element) => {
			const { direction, textAlign } = getComputedStyle(element);
			return { tag: element.tagName, direction, textAlign };
		}),
	);
	assert.deepEqual(
		styles.map(({ tag }) => tag),
		["PRE", "BLOCKQUOTE", "TABLE"],
	);
	for (const style of styles) {
		assert.equal(style.direction, "ltr", JSON.stringify(style));
		assert.equal(style.textAlign, "start", JSON.stringify(style));
	}
});

test("English quotes and lists are the same with and without the extension", async () => {
	const { withStyle, without, count } = await preview.frame.evaluate(() => {
		const ours = [...document.styleSheets].filter((sheet) =>
			sheet.href?.endsWith("/styles/preview.css"),
		);
		const english = [
			...document.querySelectorAll(".markdown-body > :is(blockquote, ul, ol)"),
		].filter((block) => !/\p{Script=Arabic}/u.test(block.textContent ?? ""));
		const snapshot = () =>
			english
				.flatMap((block) => [block, ...block.querySelectorAll("*")])
				.map((element) => {
					const style = getComputedStyle(element);
					return [...style]
						.map((name) => `${name}:${style.getPropertyValue(name)}`)
						.join(";");
				});
		const withStyle = snapshot();
		for (const sheet of ours) sheet.disabled = true;
		const without = snapshot();
		for (const sheet of ours) sheet.disabled = false;
		return { withStyle, without, count: [ours.length, english.length] };
	});
	assert.deepEqual(count, [1, 3]);
	assert.deepEqual(withStyle, without);
});

function quote(index: number) {
	return preview.frame
		.locator(".markdown-body blockquote")
		.nth(index)
		.evaluate((element) => {
			const style = getComputedStyle(element);
			return {
				left: style.borderLeftWidth,
				right: style.borderRightWidth,
				color: style.borderRightColor,
				themeColor: style.borderTopColor,
			};
		});
}

/** Every item, nested ones too, of the outermost list whose first item starts with `text`. */
function items(text: string) {
	return preview.frame.evaluate((text) => {
		const list = [
			...document.querySelectorAll(".markdown-body > :is(ul, ol)"),
		].find((element) => element.textContent?.trim().startsWith(text));
		if (!list) throw new Error(`no list starts with ${text}`);
		return [...list.querySelectorAll("li")].map((li) => {
			// The browser draws the marker on the side where the item starts.
			const block = li.querySelector(":scope > p") ?? li;
			const line = document.createRange();
			line.selectNodeContents(block.firstChild ?? block);
			const words = line.getBoundingClientRect();
			const box = li.getBoundingClientRect();
			return {
				text: block.firstChild?.textContent?.trim(),
				markerSide: getComputedStyle(li).direction,
				gapLeft: words.left - box.left,
				gapRight: box.right - words.right,
			};
		});
	}, text);
}
