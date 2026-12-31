import * as vscode from "vscode";
import { markArabicSentences } from "./direction.js";
import { allowCompactLines } from "./spacing.js";
import { drawTaskBoxes } from "./tasks.js";

const SECTION = "arabicMarkdownPreview";

/** @param {vscode.ExtensionContext} context */
export function activate(context) {
	context.subscriptions.push(
		vscode.workspace.onDidChangeConfiguration((change) => {
			// The preview keeps its last result until it is told to build the page again.
			if (change.affectsConfiguration(SECTION))
				vscode.commands.executeCommand("markdown.api.reloadPlugins");
		}),
	);
	/** @param {string} name */
	const isOn = (name) =>
		vscode.workspace.getConfiguration(SECTION).get(name, true);
	return {
		/** @param {import("./direction.js").MarkdownIt} md */
		extendMarkdownIt: (md) => {
			// Boxes come first, so the "x" of a task is not counted as a word of its sentence.
			drawTaskBoxes(md, () => isOn("taskLists"));
			markArabicSentences(md);
			return allowCompactLines(md, () => !isOn("lineSpacing"));
		},
	};
}
