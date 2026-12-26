/** The tool with which Claude puts finished files in front of the user: pictures in the conversation, other files as a card. */
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { callMetaOf } from "../preview-servers/mcp-tools";
import { ProjectFileError } from "../preview-servers/project-files";
import { fileIdentity } from "../preview-servers/page-upload";
import { checkSendFiles } from "./sendable";

export const FILES_MCP_SERVER = "fluxgate_files", SEND_FILE_TOOL = "send_file";
export const FILES_AUTO_ALLOWED_TOOLS = [`mcp__${FILES_MCP_SERVER}__${SEND_FILE_TOOL}`];
const MAX_FILES = 10, MAX_PICTURE = 20 * 1024 * 1024;
/** Kept as they are. */
const PICTURES: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp" };
/** Drawn as PNG. */
const DRAWN = new Set([".svg", ".avif", ".bmp"]);

const shape = {
  // One path alone is a list of one.
  files: z.preprocess((v) => typeof v === "string" ? [v] : v, z.array(z.string().trim().min(1).max(1000)).min(1).max(MAX_FILES)).describe("Paths of the files, absolute or relative to the session folder."),
  caption: z.string().trim().max(500).optional().describe("One line on what the files are, when they do not speak for themselves."),
  display: z.enum(["render", "attach"]).optional().describe("render (default): pictures appear in the conversation. attach: every file is a card.")
};
const DESCRIPTION = "Put finished files in front of the user. Pictures appear in the conversation; PDF, web pages, Office and text files appear as a card the user can open. Use it for a result the user asked for or will want to look at (a chart, a screenshot, a report, an export), once it is finished. Not for source code you edited, scratch files, logs or every intermediate version; send a file again only when it changed in a way that matters. Only files inside the folders of this session.";

export interface FilesHost {
  cwd: string;
  readAccess: () => { directories: string[]; deny: string[] };
  /** Keeps the bytes of a picture; what it returns goes into the event. */
  storePicture: (data: Buffer) => { attachmentId: string; name: string; mimeType: string; size: number };
  shown: (payload: any) => void;
  log?: (line: string) => void;
}

async function pictureOf(file: any, host: FilesHost) {
  const type = path.extname(file.real).toLowerCase();
  if (!PICTURES[type] && !DRAWN.has(type) || file.size > MAX_PICTURE) return null;
  try {
    let data = fs.readFileSync(file.real), name = path.basename(file.real).slice(0, 190);
    // Another file in its place since the check.
    if (fileIdentity(file.real) !== file.identity) throw new ProjectFileError(`${path.basename(file.real)} changed while it was read. Nothing was shown.`);
    if (DRAWN.has(type)) {
      const { default: sharp } = await import("sharp");
      data = await sharp(data, { limitInputPixels: 100_000_000 }).resize(2000, 2000, { fit: "inside", withoutEnlargement: true }).png().toBuffer();
      name = `${name}.png`;
    }
    return { ...host.storePicture(data), name };
  } catch (err: any) {
    if (err instanceof ProjectFileError) throw err;
    host.log?.(`a picture is shown as a file: ${err?.code ?? "not readable"}`);
    return null;
  }
}

export async function callSendFile(host: FilesHost, args: any, toolUseId: string | null = null) {
  const text = (value: string, isError = false) => ({ content: [{ type: "text", text: value }], ...(isError ? { isError } : {}) });
  const parsed = z.object(shape).safeParse(args ?? {});
  if (!parsed.success) return text(`invalid input: ${parsed.error.issues.map((i) => `${i.path.join(".") || "$"} ${i.message}`).join("; ")}`, true);
  const { caption, display } = parsed.data;
  try {
    const files = [];
    for (const file of checkSendFiles(parsed.data.files, host.cwd, host.readAccess())) files.push({ path: file.absolute, name: path.basename(file.real).slice(0, 260), size: file.size, image: display === "attach" ? null : await pictureOf(file, host) });
    host.shown({ toolUseId, caption: caption || null, files });
    return text(`Shown to the user: ${files.map((f) => f.name).join(", ")}`);
  } catch (err: any) {
    return text(err instanceof ProjectFileError ? err.message : `The files could not be shown: ${err?.code ?? "unknown error"}`, true);
  }
}

export function createFilesMcpServer(sdk: any, host: FilesHost) {
  return sdk.createSdkMcpServer({
    name: FILES_MCP_SERVER, version: "1.0.0", alwaysLoad: true,
    tools: [sdk.tool(SEND_FILE_TOOL, DESCRIPTION, shape, (args: any, extra: any) => callSendFile(host, args, callMetaOf(extra).toolUseId), { annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false } })]
  });
}
