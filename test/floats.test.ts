import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { openPreview, type Preview } from "./vscode.ts";

let preview: Preview;

before(
	async () => {
		preview = await openPreview("test/fixtures/floats.md", "img");
	},
	{ timeout: 180_000 },
);

after(() => preview?.close());

for (const alt of ["يمين", "يسار", "داخل الفقرة"]) {
	test(`Arabic text keeps a distance from the image "${alt}"`, async () => {
		const gap = await gapBeside(alt);
		assert.ok(gap >= 16, `${gap}px`);
	});
}

test("an image beside English text is left as VS Code shows it", async () => {
	assert.ok((await gapBeside("English")) < 2);
});

/** The smallest distance between an image and the lines of text beside it. */
function gapBeside(alt: string) {
	return preview.frame
		.locator(`.markdown-body img[alt="${alt}"]`)
		.evaluate((image) => {
			const block = image.closest("p") ?? image.nextElementSibling;
			const words = block?.lastChild;
			if (!words) throw new Error("there is no text beside the image");
			const range = document.createRange();
			range.selectNodeContents(words);
			const box = image.getBoundingClientRect();
			const gaps = [...range.getClientRects()]
				.filter((line) => line.top < box.bottom && line.width > 1)
				.map((line) => Math.max(line.left - box.right, box.left - line.right));
			return Math.min(...gaps);
		});
}
