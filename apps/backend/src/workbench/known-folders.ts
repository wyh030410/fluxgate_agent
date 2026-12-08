// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function knownFolderScript(folder) {
  return `$ErrorActionPreference='Stop'; [Console]::OutputEncoding=New-Object System.Text.UTF8Encoding($false); Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public static class FluxgateKnownFolder { [DllImport("shell32.dll")] public static extern int SHGetKnownFolderPath(ref Guid id, uint flags, IntPtr token, out IntPtr result); }'; $id=[Guid]'${IDS[folder]}'; $ptr=[IntPtr]::Zero; try { $hr=[FluxgateKnownFolder]::SHGetKnownFolderPath([ref]$id,0,[IntPtr]::Zero,[ref]$ptr); if($hr -ne 0){throw 'Known folder unavailable'}; [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringUni($ptr)) } finally { if($ptr -ne [IntPtr]::Zero){[Runtime.InteropServices.Marshal]::FreeCoTaskMem($ptr)} }`;
}
let IDS;

    IDS = {
      programData: "62AB5D82-FDC1-4DC3-A9DD-070D1D495D97",
      localAppData: "F1B32785-6FBA-4FCF-9D55-7B8E7F157091"
    };

export { IDS, knownFolderScript };
