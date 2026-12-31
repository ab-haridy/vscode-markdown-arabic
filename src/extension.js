import * as vscode from "vscode";
import { drawAlerts } from "./alerts.js";
import { markArabicSentences } from "./direction.js";
import { drawFootnotes } from "./footnotes.js";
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
			// These come first, so "[x]" and "[!NOTE]" are gone before the letters are counted.
			// Footnotes are first of all, because they move blocks to the end of the page.
			drawFootnotes(md, () => isOn("footnotes"));
			drawTaskBoxes(md, () => isOn("taskLists"));
			drawAlerts(md, () => isOn("alerts"));
			markArabicSentences(md);
			return allowCompactLines(md, () => !isOn("lineSpacing"));
		},
	};
}
