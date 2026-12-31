import * as vscode from "vscode";
import { markArabicSentences } from "./direction.js";
import { allowCompactLines } from "./spacing.js";

const SETTING = "arabicMarkdownPreview.lineSpacing";

/** @param {vscode.ExtensionContext} context */
export function activate(context) {
	context.subscriptions.push(
		vscode.workspace.onDidChangeConfiguration((change) => {
			// The preview keeps its last result until it is told to build the page again.
			if (change.affectsConfiguration(SETTING))
				vscode.commands.executeCommand("markdown.api.reloadPlugins");
		}),
	);
	const isCompact = () =>
		!vscode.workspace.getConfiguration().get(SETTING, true);
	return {
		/** @param {import("./direction.js").MarkdownIt} md */
		extendMarkdownIt: (md) =>
			allowCompactLines(markArabicSentences(md), isCompact),
	};
}
