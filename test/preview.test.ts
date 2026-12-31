import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { openPreview, type Preview } from "./vscode.ts";

const ARABIC = 0;
const ENGLISH = 1;
const ALIGNED = 2;
const MIXED_ROWS = 3;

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

test("the headings of an Arabic table are on the right", async () => {
	assert.equal((await measure(ARABIC)).headingAlign, "right");
});

test("a table with an English header still runs from the left", async () => {
	const table = await measure(ENGLISH);
	assert.ok(table.first.left < table.second.left, JSON.stringify(table));
	assert.ok(table.right < table.pageRight - 2, JSON.stringify(table));
});

test("an alignment written in the Markdown is kept", async () => {
	assert.equal((await measure(ALIGNED)).headingAlign, "left");
});

test("an Arabic cell reads from the right in a row that starts with code", async () => {
	const cell = await cellOf(MIXED_ROWS, "سطور");
	assert.ok(cell.lines > 1, "the cell must wrap to show its side");
	assert.ok(cell.lastLineRight < 2, JSON.stringify(cell));
	assert.ok(cell.end < cell.start, JSON.stringify(cell));
});

test("English and number cells of an Arabic table keep their own order", async () => {
	for (const text of ["English cell.", "3.5%"]) {
		const cell = await cellOf(MIXED_ROWS, text);
		assert.ok(cell.lastLineRight < 2, JSON.stringify(cell));
		assert.ok(cell.end > cell.start, JSON.stringify(cell));
	}
});

test("in an English table, Arabic cells are on the right and English ones on the left", async () => {
	const arabic = await cellOf(ENGLISH, "بناء");
	assert.ok(arabic.lastLineRight < 2, JSON.stringify(arabic));
	const english = await cellOf(ENGLISH, "build");
	assert.ok(english.lastLineLeft < 2, JSON.stringify(english));
});

/** Where the last line of a cell sits, and where its first and last letters are. */
function cellOf(index: number, text: string) {
	return preview.frame
		.locator(".markdown-body table")
		.nth(index)
		.locator("td", { hasText: text })
		.evaluate((cell) => {
			const words = cell.firstChild;
			if (!words?.textContent) throw new Error("the cell is empty");
			const letter = (at: number) => {
				const range = document.createRange();
				range.setStart(words, at);
				range.setEnd(words, at + 1);
				return range.getBoundingClientRect();
			};
			const all = document.createRange();
			all.selectNodeContents(words);
			const lines = [...all.getClientRects()];
			const bottom = Math.max(...lines.map((line) => line.bottom));
			const last = lines.filter((line) => line.bottom > bottom - 2);
			const box = cell.getBoundingClientRect();
			const style = getComputedStyle(cell);
			const left = Math.min(...last.map((line) => line.left));
			const right = Math.max(...last.map((line) => line.right));
			return {
				lines: new Set(lines.map((line) => Math.round(line.bottom))).size,
				lastLineLeft: left - box.left - Number.parseFloat(style.paddingLeft),
				lastLineRight:
					box.right - Number.parseFloat(style.paddingRight) - right,
				start: letter(0).left,
				end: letter(words.textContent.length - 1).left,
			};
		});
}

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
