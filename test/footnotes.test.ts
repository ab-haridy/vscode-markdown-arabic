import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { openPreview, type Preview } from "./vscode.ts";

const SETTING = "arabicMarkdownPreview.footnotes";

let preview: Preview;

before(
	async () => {
		preview = await openPreview("test/fixtures/footnotes.md", "h2");
	},
	{ timeout: 180_000 },
);

after(() => preview?.close());

test("a click on a number goes to its note, and the arrow comes back", async () => {
	assert.equal(await isInView("#fnref-1"), true);
	assert.equal(await isInView("#fn-1"), false);
	await preview.frame.locator("#fnref-1").click();
	await waitForView("#fn-1");
	assert.equal(await isInView("#fnref-1"), false);
	await preview.frame.locator('#fn-1 a[href="#fnref-1"]').click();
	await waitForView("#fnref-1");
});

test("notes are numbered in the order they are used, with the same number each time", async () => {
	assert.deepEqual(
		await preview.frame
			.locator(".markdown-body > p sup")
			.evaluateAll((all) => all.map((number) => number.textContent)),
		["1", "2", "1", "1", "2", "3"],
	);
	const notes = await texts("section li");
	assert.equal(notes.length, 4);
	assert.match(notes[0], /^نص الحاشية الأولى/);
	assert.match(notes[1], /^الفقرة الأولى[\s\S]*الفقرة الثانية/);
	assert.match(notes[2], /^An English note/);
	assert.match(notes[3], /^كلمة/);
});

test("every link of a note leads to something on the page", async () => {
	const lost = await preview.frame.evaluate(() =>
		[...document.querySelectorAll<HTMLAnchorElement>("sup a, section a")]
			.map((link) => link.getAttribute("href")?.slice(1) ?? "")
			.filter((id) => !document.getElementById(id)),
	);
	assert.deepEqual(lost, []);
	const returns = preview.frame.locator("#fn-1 a");
	assert.equal(await returns.count(), 3, "one arrow for each use");
});

test("the arrow of an Arabic note points right, and of an English one left", async () => {
	assert.match((await texts("#fn-1 a"))[0], /↪/);
	assert.match((await texts("#fn-3 a"))[0], /↩/);
});

test("the numbers of the notes are on the right", async () => {
	const direction = await preview.frame
		.locator("#fn-1")
		.evaluate((note) => getComputedStyle(note).direction);
	assert.equal(direction, "rtl");
});

test("two numbers side by side read from the right in Arabic", async () => {
	const [first, second] = await preview.frame
		.locator("#fnref-1-3, #fnref-2-2")
		.evaluateAll((all) => all.map((one) => one.getBoundingClientRect().left));
	assert.ok(first > second, `${first} ${second}`);
});

test("text that is not a footnote is kept", async () => {
	const [line] = (await texts("p")).filter((text) => /بلا تعريف/.test(text));
	assert.equal(line, "مرجع بلا تعريف[^missing]، وكود [^1]، وهروب [^1].");
});

test("the setting shows the text again", async () => {
	await preview.configure({ [SETTING]: false });
	const deadline = Date.now() + 15_000;
	let notes = -1;
	while (notes !== 0 && Date.now() < deadline) {
		await preview.refresh();
		// The page can be replaced between the two calls. The next round finds the new one.
		notes = await preview.frame
			.locator(".arabic-markdown-footnotes")
			.count()
			.catch(() => -1);
	}
	assert.equal(notes, 0);
	assert.ok((await texts("p")).some((text) => text.includes("حاشية[^1]")));
});

function texts(selector: string) {
	return preview.frame
		.locator(`.markdown-body ${selector}`)
		.evaluateAll((all) => all.map((one) => one.textContent?.trim() ?? ""));
}

function isInView(selector: string) {
	return preview.frame.locator(selector).evaluate((element) => {
		const { top, bottom } = element.getBoundingClientRect();
		return bottom > 0 && top < window.innerHeight;
	});
}

async function waitForView(selector: string) {
	const deadline = Date.now() + 5_000;
	while (Date.now() < deadline) {
		if (await isInView(selector)) return;
		await new Promise((done) => setTimeout(done, 50));
	}
	assert.fail(`${selector} did not come into view`);
}
