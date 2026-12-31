import { downloadVSCode } from "./vscode.ts";

// Runs once before the tests. Test files run at the same time, and two downloads into the same
// folder break each other.
await downloadVSCode();
