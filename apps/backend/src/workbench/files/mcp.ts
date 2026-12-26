/** The tool with which Claude puts finished files in front of the user: pictures in the conversation, other files as a card. */
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { callMetaOf } from "../preview-servers/mcp-tools";
import { ProjectFileError } from "../preview-servers/project-files";
import { fileIdentity } from "../preview-servers/page-upload";
import { checkSendFiles } from "./sendable";

export const FILES_MCP_SERVER = "fluxgate_files", SEND_FILE_TOOL = "send_file", CREATE_DOCUMENT_TOOL = "create_document";
export const FILES_AUTO_ALLOWED_TOOLS = [SEND_FILE_TOOL, CREATE_DOCUMENT_TOOL].map((tool) => `mcp__${FILES_MCP_SERVER}__${tool}`);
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

const documentShape = {
  title: z.string().trim().min(1).max(200).describe("Title of the document, in the language of the user."),
  file_name: z.string().trim().max(120).optional().describe("Name of the file without a folder; made from the title when left out.")
};
const DOCUMENT_DESCRIPTION = "Open a new document beside the conversation for a text the user will keep, read or edit: a report, plan, letter, article, summary to hand on. Call it first, before researching or writing, so that the user sees the document at once. It returns the path; then write the text as Markdown with Write to exactly that path, and change it later with Edit. The user sees the text while you write it and can edit it there; when they did, read the file before you change it. Do not repeat the text in your reply. Not for short answers, for code, or for a file format the user named (Word, PDF and so on).";

export interface FilesHost {
  cwd: string;
  readAccess: () => { directories: string[]; deny: string[] };
  /** Keeps the bytes of a picture; what it returns goes into the event. */
  storePicture: (data: Buffer) => { attachmentId: string; name: string; mimeType: string; size: number };
  shown: (payload: any) => void;
  planMode: () => boolean;
  /** Reserves the file, opens the panel and gives the path. */
  createDocument: (input: { title: string; file_name?: string }, toolUseId: string | null) => string;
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

const text = (value: string, isError = false) => ({ content: [{ type: "text", text: value }], ...(isError ? { isError } : {}) });
const invalid = (error: any) => text(`invalid input: ${error.issues.map((i: any) => `${i.path.join(".") || "$"} ${i.message}`).join("; ")}`, true);

export function callCreateDocument(host: FilesHost, args: any, toolUseId: string | null = null) {
  const parsed = z.object(documentShape).safeParse(args ?? {});
  if (!parsed.success) return invalid(parsed.error);
  if (host.planMode()) return text("This session is in plan mode: put the text into the plan, or wait until the user leaves plan mode.", true);
  try {
    return text(`Document opened: ${host.createDocument(parsed.data as any, toolUseId)}\nNothing is written yet: write the text with Write to this path.`);
  } catch (err: any) {
    return text(`The document could not be opened: ${err?.code ?? "unknown error"}`, true);
  }
}
export async function callSendFile(host: FilesHost, args: any, toolUseId: string | null = null) {
  const parsed = z.object(shape).safeParse(args ?? {});
  if (!parsed.success) return invalid(parsed.error);
  const { caption, display } = parsed.data;
  try {
    const files = [];
    for (const file of checkSendFiles(parsed.data.files, host.cwd, host.readAccess())) files.push({ path: file.absolute, name: path.basename(file.real).slice(0, 260), size: file.size, image: display === "attach" ? null : await pictureOf(file, host) });
    host.shown({ toolUseId, as: "files", title: null, caption: caption || null, files });
    return text(`Shown to the user: ${files.map((f) => f.name).join(", ")}`);
  } catch (err: any) {
    return text(err instanceof ProjectFileError ? err.message : `The files could not be shown: ${err?.code ?? "unknown error"}`, true);
  }
}

export function createFilesMcpServer(sdk: any, host: FilesHost) {
  return sdk.createSdkMcpServer({
    name: FILES_MCP_SERVER, version: "1.0.0", alwaysLoad: true,
    tools: [
      sdk.tool(SEND_FILE_TOOL, DESCRIPTION, shape, (args: any, extra: any) => callSendFile(host, args, callMetaOf(extra).toolUseId), { annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false } }),
      sdk.tool(CREATE_DOCUMENT_TOOL, DOCUMENT_DESCRIPTION, documentShape, async (args: any, extra: any) => callCreateDocument(host, args, callMetaOf(extra).toolUseId), { annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false } })]
  });
}
