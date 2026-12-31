import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { openPreview, type Preview } from "./vscode.ts";

const SETTING = "arabicMarkdownPreview.taskLists";

let preview: Preview;

before(
	async () => {
		preview = await openPreview("test/fixtures/tasks.md", "li");
	},
	{ timeout: 180_000 },
);

after(() => preview?.close());

for (const [text, checked] of [
	["مهمة منتهية", true],
	["مهمة باقية", false],
	["فرع منته", true],
	["English task in an Arabic list", false],
	["مهمة متباعدة", true],
	["English loose task", false],
	["مهمة مرقمة", true],
] as const) {
	test(`"${text}" has its box on the right, in place of the marker`, async () => {
		const task = await find(text);
		assert.ok(task.box, "there is no box");
		assert.equal(task.box.checked, checked);
		assert.ok(task.box.left >= task.right, JSON.stringify(task));
		assert.equal(task.marker, "none");
	});
}

for (const [text, checked] of [
	["Finished task", true],
	["Open task", false],
] as const) {
	test(`"${text}" has its box on the left`, async () => {
		const task = await find(text);
		assert.ok(task.box, "there is no box");
		assert.equal(task.box.checked, checked);
		assert.ok(task.box.right <= task.left, JSON.stringify(task));
	});
}

test("the boxes of a list line up", async () => {
	const lefts = await Promise.all(
		["مهمة منتهية", "مهمة باقية", "English task in an Arabic list"].map(
			async (text) => (await find(text)).box?.left,
		),
	);
	assert.equal(new Set(lefts).size, 1, JSON.stringify(lefts));
});

test("a box is level with the first line of its task", async () => {
	for (const text of ["مهمة منتهية", "مهمة متباعدة", "Finished task"]) {
		const offset = (await find(text)).box?.offset ?? Number.NaN;
		assert.ok(Math.abs(offset) <= 2, `${text}: ${offset}px`);
	}
});

test("a box cannot be changed, because the preview does not write to the file", async () => {
	const boxes = preview.frame.locator(".markdown-body input");
	assert.equal(await boxes.count(), 9);
	for (const box of await boxes.all())
		assert.equal(await box.isDisabled(), true);
});

test("text that is not a task has no box", async () => {
	for (const text of [
		"بند عادي",
		"[x] مكتوبة نصًا",
		"x رابط",
		"[y] ليست مهمة",
	]) {
		const item = await find(text);
		assert.equal(item.box, null, text);
		assert.equal(item.marker, "disc", text);
	}
});

test("the setting shows the text again, still from the right", async () => {
	await preview.configure({ [SETTING]: false });
	const deadline = Date.now() + 15_000;
	let boxes = -1;
	while (boxes !== 0 && Date.now() < deadline) {
		await preview.refresh();
		// The page can be replaced between the two calls. The next round finds the new one.
		boxes = await preview.frame
			.locator(".markdown-body input")
			.count()
			.catch(() => -1);
	}
	assert.equal(boxes, 0);
	const task = await find("[x] مهمة منتهية");
	assert.equal(task.direction, "rtl");
	assert.equal(task.marker, "disc");
});

/** The item that starts with `text`: where its words are, and its box. */
function find(text: string) {
	return preview.frame.evaluate((text) => {
		const item = [...document.querySelectorAll(".markdown-body li")].find(
			(li) => li.textContent?.replace("\u200f", "").trim().startsWith(text),
		);
		if (!item) throw new Error(`no item starts with ${text}`);
		const box = item.querySelector<HTMLInputElement>(":scope > input");
		const { left, right } = item.getBoundingClientRect();
		const { direction, listStyleType } = getComputedStyle(item);
		const place = box?.getBoundingClientRect();
		const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
		while (walker.nextNode() && !walker.currentNode.textContent?.trim());
		const words = document.createRange();
		words.selectNodeContents(walker.currentNode);
		const [line] = words.getClientRects();
		const middle = ({ top, bottom }: DOMRect) => (top + bottom) / 2;
		return {
			left,
			right,
			direction,
			marker: listStyleType,
			box:
				box && place
					? {
							checked: box.checked,
							left: place.left,
							right: place.right,
							offset: middle(place) - middle(line),
						}
					: null,
		};
	}, text);
}
