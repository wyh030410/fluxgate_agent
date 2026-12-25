// Texts of the native dialogs that the main process shows, in both interface languages.
const TEXTS = {
  zh: {
    startFailed: "Fluxgate Agent 启动失败",
    userDirFailed: "无法准备用户目录：{dir}\n{error}",
    startFailedDetail: "{error}\n\n启动日志：{log}\n请将此日志发给技术支持，无需删除项目数据。",
    tampered: "启动时检测到安装文件已被篡改 ({code})，请重新安装后使用。\n\n涉及文件：{file}",
    unknown: "未知",
    windowNotReady: "窗口未就绪",
    pickDataDir: "选择数据存储目录",
    dataDirSame: "不能选择当前数据目录",
    dataDirInside: "目标目录在当前数据目录内部",
    dataDirParent: "目标目录是当前数据目录的上级目录",
    dataDirReadOnly: "目标目录不可写",
    pickAuthority: "选择公司的证书文件",
    pickClientCertificate: "选择客户端证书",
    pickClientKey: "选择证书的私钥文件",
    pickExportDir: "选择导出文件夹",
    exportInDataDir: "不能导出到应用的数据目录里，请另选一个文件夹",
    exportReadOnly: "目标文件夹不可写",
    errorTitle: "Fluxgate Agent 遇到问题",
    errorMessage: "Fluxgate Agent 内部出错，部分功能可能不再正常。",
    errorDetail: "{error}\n\n建议重新启动应用。会话会先正常结束，之后可以重新打开继续。\n日志：{log}",
    restart: "重新启动",
    later: "稍后"
  },
  en: {
    startFailed: "Fluxgate Agent could not start",
    userDirFailed: "The user folder could not be prepared: {dir}\n{error}",
    startFailedDetail: "{error}\n\nStart log: {log}\nPlease send this log to support. There is no need to delete project data.",
    tampered: "Installed files were changed ({code}). Please reinstall the app before using it.\n\nFile: {file}",
    unknown: "unknown",
    windowNotReady: "The window is not ready",
    pickDataDir: "Choose the data folder",
    dataDirSame: "This is already the current data folder",
    dataDirInside: "The folder is inside the current data folder",
    dataDirParent: "The folder contains the current data folder",
    dataDirReadOnly: "The folder is not writable",
    pickAuthority: "Choose the certificate file of your company",
    pickClientCertificate: "Choose the client certificate",
    pickClientKey: "Choose the private key of the certificate",
    pickExportDir: "Choose the export folder",
    exportInDataDir: "Files cannot be exported into the app's data folder. Choose another folder.",
    exportReadOnly: "The folder is not writable",
    errorTitle: "Fluxgate Agent ran into a problem",
    errorMessage: "Something went wrong inside Fluxgate Agent. Some features may no longer work correctly.",
    errorDetail: "{error}\n\nWe recommend restarting the app. Sessions are closed properly first, and you can reopen them afterwards.\nLog: {log}",
    restart: "Restart",
    later: "Later"
  }
} as const;

export type NativeTextKey = keyof (typeof TEXTS)["zh"];

export function nativeText(locale: "zh" | "en", key: NativeTextKey, values: Record<string, unknown> = {}): string {
  return TEXTS[locale][key].replace(/\{(\w+)\}/g, (whole, name) => (name in values ? String(values[name]) : whole));
}

export { TEXTS as NATIVE_TEXTS };
