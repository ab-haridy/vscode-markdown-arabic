import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { openPreview, type Preview } from "./vscode.ts";

const SETTING = "arabicMarkdownPreview.alerts";

let preview: Preview;

before(
	async () => {
		preview = await openPreview("test/fixtures/alerts.md", "blockquote");
	},
	{ timeout: 180_000 },
);

after(() => preview?.close());

for (const [text, title] of [
	["نص الملاحظة", "ملاحظة"],
	["npm أداة مفيدة", "نصيحة"],
	["قائمة داخل التنبيه", "مهم"],
	["نص التحذير", "تحذير"],
	["نص الخطر", "خطر"],
]) {
	test(`the alert "${title}" has an Arabic title and its bar on the right`, async () => {
		const alert = await find(text);
		assert.equal(alert.title, title);
		assert.equal(alert.titleDirection, "rtl");
		assert.equal(alert.barLeft, "0px");
		assert.equal(alert.barRight, "5px");
		assert.ok(!alert.text.includes("[!"), alert.text);
	});
}

test("every kind has its own colour", async () => {
	const alerts = await Promise.all(
		["نص الملاحظة", "npm أداة", "قائمة داخل", "نص التحذير", "نص الخطر"].map(
			find,
		),
	);
	assert.equal(new Set(alerts.map(({ color }) => color)).size, 5);
});

test("every kind has its own icon, before its title", async () => {
	const icons = await preview.frame
		.locator(".arabic-markdown-alert-title")
		.evaluateAll((titles) =>
			titles.map((title) => {
				const icon = title.querySelector("svg");
				const words = document.createRange();
				if (!icon || !title.lastChild) throw new Error("the title has no icon");
				words.selectNodeContents(title.lastChild);
				const place = icon.getBoundingClientRect();
				const text = words.getBoundingClientRect();
				return {
					lines: icon.innerHTML,
					width: place.width,
					before:
						getComputedStyle(title).direction === "rtl"
							? place.left >= text.right
							: place.right <= text.left,
				};
			}),
		);
	assert.equal(icons.length, 6);
	assert.equal(new Set(icons.map(({ lines }) => lines)).size, 5);
	for (const { width, before } of icons) {
		assert.ok(width > 10 && width < 24, `${width}px`);
		assert.ok(before);
	}
});

test("an English alert has an English title and its bar on the left", async () => {
	const alert = await find("An English note");
	assert.equal(alert.title, "Note");
	assert.equal(alert.titleDirection, "ltr");
	assert.equal(alert.barLeft, "5px");
	assert.equal(alert.barRight, "0px");
});

test("a quote that GitHub does not take as an alert stays a quote", async () => {
	for (const text of [
		"نص في السطر نفسه",
		"مكتوبة نصًا",
		"نوع غير معروف",
		"اقتباس عادي",
		"تنبيه داخل قائمة",
	])
		assert.equal((await find(text)).title, null, text);
	const quotes = preview.frame.locator(".markdown-body blockquote");
	assert.equal(await quotes.count(), 12);
	const alerts = preview.frame.locator(".arabic-markdown-alert");
	assert.equal(await alerts.count(), 6);
});

test("the setting shows the text again, on the side of its language", async () => {
	await preview.configure({ [SETTING]: false });
	const deadline = Date.now() + 15_000;
	let alerts = -1;
	while (alerts !== 0 && Date.now() < deadline) {
		await preview.refresh();
		// The page can be replaced between the two calls. The next round finds the new one.
		alerts = await preview.frame
			.locator(".arabic-markdown-alert")
			.count()
			.catch(() => -1);
	}
	assert.equal(alerts, 0);
	const arabic = await find("نص التحذير");
	assert.ok(arabic.text.includes("[!WARNING]"), arabic.text);
	assert.equal(arabic.barRight, "5px");
	assert.equal((await find("An English note")).barLeft, "5px");
});

/** The quote that holds `text`. */
function find(text: string) {
	return preview.frame
		.locator(".markdown-body blockquote", { hasText: text })
		.evaluate((quote) => {
			const style = getComputedStyle(quote);
			const title = quote.querySelector(".arabic-markdown-alert-title");
			return {
				text: quote.textContent ?? "",
				title: title?.textContent ?? null,
				titleDirection: title && getComputedStyle(title).direction,
				barLeft: style.borderLeftWidth,
				barRight: style.borderRightWidth,
				color: style.borderRightColor,
			};
		});
}
