import { markArabicSentences } from "./direction.js";

export function activate() {
	return { extendMarkdownIt: markArabicSentences };
}
