import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { downloadAndUnzipVSCode } from "@vscode/test-electron";
import { _electron, type Frame } from "playwright-core";

const ROOT = resolve(import.meta.dirname, "..");

export interface Preview {
	/** The document that holds the rendered Markdown. */
	frame: Frame;
	/** Changes the user settings while VS Code runs. The page may be built again after it. */
	configure(settings: Record<string, unknown>): Promise<void>;
	/** Finds the page again, because VS Code replaces the frame when it builds the page. */
	refresh(): Promise<void>;
	close(): Promise<void>;
}

/** Downloads the VS Code under test, or finds the copy that is already there. */
export function downloadVSCode() {
	return downloadAndUnzipVSCode(process.env.VSCODE_VERSION ?? "stable");
}

/**
 * Opens a Markdown file in the preview of a real, clean VS Code that has only this extension.
 * It is ready when the preview holds an element that matches `selector`.
 */
export async function openPreview(
	file: string,
	selector: string,
): Promise<Preview> {
	const executablePath = await downloadVSCode();
	// Short, because macOS limits the length of socket paths inside it.
	const home = await mkdtemp(join(tmpdir(), "mda-"));
	await mkdir(join(home, "User"), { recursive: true });
	const configure = (settings: Record<string, unknown>) =>
		writeFile(
			join(home, "User", "settings.json"),
			JSON.stringify({
				"workbench.editorAssociations": {
					"*.md": "vscode.markdown.preview.editor",
				},
				"workbench.startupEditor": "none",
				"telemetry.telemetryLevel": "off",
				"update.mode": "none",
				...settings,
			}),
		);
	await configure({});
	const app = await _electron.launch({
		executablePath,
		args: [
			`--extensionDevelopmentPath=${ROOT}`,
			`--user-data-dir=${home}`,
			`--extensions-dir=${join(home, "extensions")}`,
			"--disable-workspace-trust",
			"--skip-welcome",
			"--skip-release-notes",
			"--no-sandbox",
			resolve(ROOT, file),
		],
	});
	const close = async () => {
		await app.close();
		await rm(home, { recursive: true, force: true });
	};
	const find = () =>
		findPreview(() => app.windows().flatMap((w) => w.frames()), selector);
	try {
		const preview: Preview = {
			frame: await find(),
			configure,
			refresh: async () => {
				preview.frame = await find();
			},
			close,
		};
		return preview;
	} catch (error) {
		await close();
		throw error;
	}
}

async function findPreview(
	frames: () => Frame[],
	selector: string,
): Promise<Frame> {
	const deadline = Date.now() + 40_000;
	while (Date.now() < deadline) {
		for (const frame of frames()) {
			const ready = await frame
				.locator(`.markdown-body ${selector}`)
				.count()
				.catch(() => 0);
			if (ready > 0) return frame;
		}
		await new Promise((done) => setTimeout(done, 250));
	}
	throw new Error(
		`No Markdown preview appeared. Frames: ${frames()
			.map((f) => f.url().slice(0, 80))
			.join(", ")}`,
	);
}
