import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { openPreview, type Preview } from "./vscode.ts";

const ARABIC = 0;
const ENGLISH = 1;
const ALIGNED = 2;

let preview: Preview;

before(
	async () => {
		preview = await openPreview("test/fixtures/tables.md", "table");
	},
	{ timeout: 180_000 },
);

after(() => preview?.close());

test("the first column of an Arabic table is on the right", async () => {
	const table = await measure(ARABIC);
	assert.ok(table.first.left > table.second.left, JSON.stringify(table));
});

test("an Arabic table sits at the right edge of the page", async () => {
	const table = await measure(ARABIC);
	assert.ok(Math.abs(table.right - table.pageRight) < 2, JSON.stringify(table));
});

test("the headings of an Arabic table start from the right", async () => {
	assert.equal((await measure(ARABIC)).headingAlign, "start");
});

test("a table with an English header still runs from the left", async () => {
	const table = await measure(ENGLISH);
	assert.ok(table.first.left < table.second.left, JSON.stringify(table));
	assert.ok(table.right < table.pageRight - 2, JSON.stringify(table));
});

test("an alignment written in the Markdown is kept", async () => {
	assert.equal((await measure(ALIGNED)).headingAlign, "left");
});

function measure(index: number) {
	return preview.frame
		.locator(".markdown-body table")
		.nth(index)
		.evaluate((table) => {
			const box = (element: Element) => {
				const { left, right } = element.getBoundingClientRect();
				return { left, right };
			};
			const [first, second] = table.querySelectorAll("th");
			const heading = document.querySelector(".markdown-body h1");
			if (!heading)
				throw new Error("the page has no heading to measure against");
			return {
				first: box(first),
				second: box(second),
				right: box(table).right,
				pageRight: box(heading).right,
				headingAlign: getComputedStyle(first).textAlign,
			};
		});
}
