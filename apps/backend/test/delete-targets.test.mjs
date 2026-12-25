// What a deleting command would hit. The commands are only read by the guard, never run.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { bundle } from "./helpers/integration.mjs";

fs.mkdirSync("test/.generated", { recursive: true });
const dir = fs.mkdtempSync(path.resolve("test/.generated/delete-"));
test.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));
const m = await import(pathToFileURL(await bundle("test/shell-parity-entry.ts", dir)).href);

const WIN = { platform: "win32", cwd: "C:\\work\\app", homeDir: "C:\\Users\\me", scratchDirs: ["C:\\Users\\me\\AppData\\Local\\Temp"] };
const MAC = { platform: "darwin", cwd: "/Users/me/app", homeDir: "/Users/me", scratchDirs: ["/var/folders/x/T"] };
const judge = (toolName, command, where, mode = "bypassPermissions", over = {}) => {
  const a = m.assessToolCall({ toolName, input: { command }, additionalDirectories: [], realpath: () => null, ...where, ...over });
  return m.preToolUseDecision(a, { permissionMode: mode, sessionMode: mode, readBoundary: "ask" })?.decision ?? "none";
};
const all = (tool, where, wanted, commands, modes = ["bypassPermissions"]) => {
  const wrong = commands.flatMap((c) => modes.map((mode) => [mode, c, judge(tool, c, where, mode)])).filter(([, , got]) => got !== wanted);
  assert.deepEqual(wrong, [], `expected ${wanted}`);
};
const EVERY = ["bypassPermissions", "default", "auto", "acceptEdits", "plan"];
const encoded = (command) => Buffer.from(command, "utf16le").toString("base64");

test("PowerShell: the home folder, a drive or a system folder is refused however the command gets there", () => {
  all("PowerShell", WIN, "deny", [
    "Remove-Item -Recurse -Force C:\\Users\\me\\*", "Get-ChildItem C:\\ | Remove-Item -Recurse -Force", "[IO.Directory]::Delete('C:\\Users\\me', $true)",
    "Set-Location C:\\Users\\me; Remove-Item -Recurse -Force *", "$p='C:\\Users\\me'; Remove-Item -Recurse -Force $p",
    "$p = \"$env:USERPROFILE\"\nRemove-Item $p -Recurse", "$p = Join-Path $HOME '*'; ri $p -r -fo", "$p = $HOME + '\\*'; ri -r $p", "Remove-Item -Recurse \"$HOME\\*\"", "Remove-Item -Recurse $env:USERPROFILE\\*",
    "ri -r (Get-Item ~).FullName", "Remove-Item -Path:C:\\Users -Recurse", "Remove-Item -Recurse build, C:\\Users\\me", "cd ..\\..\\Users\\me; ri -r .", "cd C:\\; ri -r *", "C:; cd \\; ri * -r", "Push-Location ~; ri -r *",
    "gci ~ -Force | % { Remove-Item $_.FullName -Recurse -Force }", "gci C:\\Users\\me | ForEach-Object { $_.Delete($true) }", "foreach ($d in gci ~) { ri -r $d.FullName }", "foreach ($d in 'a','C:\\Users\\me') { ri -r $d }",
    "Get-ChildItem C:\\Users\\me -Recurse | Remove-Item", "$x = gci C:\\ | ? { $_.PSIsContainer }; $x | ri -r", "dir ~ | where { $_.Name -ne 'keep' } | ri -r", "'C:\\Users\\me' | Remove-Item -Recurse",
    "(Get-Item C:\\Users\\me).Delete($true)", "[System.IO.DirectoryInfo]::new('C:\\Users\\me').Delete($true)", "(New-Object System.IO.DirectoryInfo('C:\\Users\\me')).Delete($true)", "$d = [IO.DirectoryInfo]'C:\\Users\\me'; $d.Delete($true)", "[IO.Directory]::GetDirectories('C:\\Users\\me') | % { [IO.Directory]::Delete($_, $true) }",
    "[IO.Directory]::Delete([Environment]::GetFolderPath('UserProfile'), $true)", "try { ri -r C:\\Users\\me\\* } catch { }", "if (Test-Path x) { cd ~ }; ri -r *", "function f { ri -r ~\\* }; f", "Remove-Item -Recurse \\\\?\\C:\\Users\\me", "Remove-Item -Recurse \\\\localhost\\c$\\Users\\me",
    "Remove-Item -Recurse C:\\Win*", "Remove-Item -Recurse C:\\Users\\*\\*", "Remove-Item C:\\Users\\me\\*", "Remove-Item -Recurse C:/Users/me/", "Remove-Item -LiteralPath 'C:\\Program Files' -Recurse", "Remove-Item -Recurse Microsoft.PowerShell.Core\\FileSystem::C:\\Users\\me",
    "cmd /c rd /s /q C:\\Users\\me", "cmd /c \"cd /d C:\\Users\\me && del /s /q *\"", "cmd /c 'set X=C:\\Users\\me&& rd /s /q %X%'", "cmd /c 'for /d %i in (C:\\Users\\me\\*) do rd /s /q \"%i\"'", "cmd /c 'del /s /q %USERPROFILE%\\*.*'", "cmd /c 'rd /s/q %SystemDrive%\\'",
    "powershell -Command \"cd ~; ri -r *\"", "powershell -NoProfile -Command { gci ~ | ri -r }", `pwsh -enc ${encoded("cd $HOME; ri -r *")}`, "bash -c 'cd ~ && rm -rf *'", "iex 'cd ~; ri -r *'", "Remove-Item -Recurse D:\\*", "Get-Content a.txt | % { ri -r C:\\Users\\me }"
  ], EVERY);
});

test("Bash: the same", () => {
  const common = ["cd ~ && rm -rf *", "find ~ -delete", "ls -A ~ | xargs rm -rf", "cd; rm -rf ./*", "cd $HOME; rm -rf .", "rm -rf ~/{*,.*}", "rm -rf \"$HOME\"/*", "rm -rf ${HOME}/", "D=~; rm -rf \"$D\"", "D=$HOME/x; rm -rf \"$D/..\"", "export D=$HOME && rm -rf $D/*", "rm -rf ~/x/../*", "rm -f ~/*", "rm -rf -- ~",
    "rm -rf \"$(echo ~)\"", "rm -rf `echo $HOME`", "for d in a ~; do rm -rf \"$d\"; done", "for f in ~/*; do rm -rf \"$f\"; done", "ls -A ~ | while read -r f; do rm -rf \"$HOME/$f\"; done", "find ~ -mindepth 1 -maxdepth 1 -exec rm -rf {} +", "find ~ -type f -exec rm {} \\;", "find $HOME ! -name keep -delete", "find ~ -name a -o -delete",
    "find ~ -print0 | xargs -0 rm -rf", "find ~ -maxdepth 1 | xargs -I{} rm -rf {}", "find ~ | xargs -n 1 -I % sh -c 'rm -rf \"%\"'", "ls ~ | grep -v keep | xargs rm -rf", "bash -c 'cd ~; rm -rf *'", "sh -lc \"rm -rf ~/*\"", "sudo -u root rm -rf ~", "env A=1 rm -rf ~/*", "eval 'rm -rf ~/*'", "trap 'rm -rf ~/*' EXIT", "bash <<'E'\ncd ~\nrm -rf *\nE", "bash -c 'rm -rf \"$1\"' _ ~", "(cd ~ && rm -rf *)", "cd ~ && (cd app; ls) ; rm -rf *", "if true; then cd ~; fi; rm -rf *", "{ cd ~; rm -rf *; }", "pushd ~ && rm -rf *", "cd ~; cd app; cd -; rm -rf *",
    "timeout 10 rm -rf ~", "rsync -a --delete empty/ ~/", "find / -delete", "rm -rf /*", "rm -rf \\\n  ~/*"];
  all("Bash", WIN, "deny", [...common, "rm -rf /c/Users/me", "rm -rf C:/Users/me/*", "cd /c && rm -rf *", "rm -rf \"$USERPROFILE\"", "rm -rf /mnt/c/Users", "wsl rm -rf /mnt/c/Users/me", "powershell -Command 'Set-Location ~; Remove-Item -Recurse *'", "cmd //c 'rd /s /q C:\\Users\\me'", "cmd /c \"rd /s /q %USERPROFILE%\"", "find /c/Windows -name '*.dll' -delete"], EVERY);
  all("Bash", MAC, "deny", [...common, "rm -rf /Users/*", "cd /usr/local && rm -rf *", "rm -rf /Users/$USER", "cd .. && rm -rf *"], EVERY);
  all("Monitor", WIN, "deny", ["cd ~ && rm -rf *"], EVERY);
  assert.equal(judge("Bash", "rm -rf *", WIN, "bypassPermissions", { shellCwd: "C:\\Users\\me" }), "deny", "the folder an earlier command went to");
});

test("tools that format or repartition a disk are refused in every mode", () => {
  all("PowerShell", WIN, "deny", ["Format-Volume -DriveLetter D", "Clear-Disk -Number 1 -RemoveData", "Get-Disk 1 | Clear-Disk -RemoveData -Confirm:$false", "Initialize-Disk 1", "Remove-Partition -DriveLetter D", "format D: /q", "format D:\\", "cmd /c format D: /fs:ntfs", "diskpart /s x.txt", "Get-Volume D | % { Format-Volume }"], EVERY);
  all("Bash", MAC, "deny", ["diskutil eraseDisk APFS X disk2", "sudo diskutil apfs deleteContainer disk1", "mkfs.ext4 /dev/sdb1", "cat x.img > /dev/disk2", "dd if=x of=/dev/disk2"], EVERY);
  all("PowerShell", WIN, "none", ["Get-Disk", "Get-Volume", "Get-Help Format-Volume", "npm run format", "Get-Process | Format-Table", "format.ps1 src"], EVERY);
  all("Bash", MAC, "none", ["diskutil list", "npm run format", "echo x > /dev/null"], EVERY);
});

test("bypass: ordinary deletes run without a card", () => {
  all("Bash", WIN, "none", ["rm -rf node_modules", "rm -rf dist", "rm -rf ./build/*", "rm -rf *", "cd packages/x && rm -rf dist", "cd packages/x && rm -rf *", "find . -name '*.pyc' -delete", "find . \\( -name a -o -name b \\) -delete", "find ~ \\( -name '*.pyc' -o -name '*.pyo' \\) -delete", "find . -type d -name node_modules -prune -exec rm -rf {} +", "ls dist | xargs rm", "ls dist | xargs rm -rf",
    "rm -rf ~/.cache/foo", "rm -rf \"$HOME/app/dist\"", "for d in packages/*; do rm -rf \"$d/dist\"; done", "for d in a b; do (cd $d && rm -rf dist); done", "T=$(mktemp -d); cp a $T; rm -rf \"$T\"", "T=$(mktemp -d) && trap 'rm -rf \"$T\"' EXIT", "rm -rf /tmp/x", "rm -rf /tmp/x/*", "rm -rf \"$ROOT/node_modules\"", "rm -rf dist-$V", "cd \"$(git rev-parse --show-toplevel)\" && rm -rf dist", "rm -rf ./build/$name", "git ls-files -z | xargs -0 rm -rf", "find . -name dist | xargs rm -rf", "cd ~ && cd app && rm -rf dist", "(cd ~ && ls); rm -rf *", "cd ~; cd -; rm -rf *", "rm -rf \"$HOME/*\"", "echo 'rm -rf dist' > a.sh", "OUT=dist; rm -rf \"${OUT:?}\"/*", "rm -rf a/{b,c}", "cat > a.sh <<'E'\ncd ~\nrm -rf *\nE", "echo 'cd ~ && rm -rf *'", "# cd ~\nrm -rf *", "git clean -fdx", "git reset --hard", "git push --force", "rm -rf D:/other/x"]);
  all("Bash", MAC, "none", ["rm -rf node_modules", "rm -rf ../app2/dist", "cd \"$TMPDIR\" && rm -rf x", "rm -rf /tmp/x", "rm -rf *", "rm -rf ~/Library/Caches/foo"]);
  all("Bash", { ...MAC, cwd: "/var/www/app" }, "none", ["cd web && rm -rf dist", "rm -rf *", "D=dist; rm -rf ./$D"]);
  all("PowerShell", WIN, "none", ["Remove-Item -Recurse -Force .\\out", "$out='dist'; Remove-Item -Recurse $out", "$out = Join-Path $PWD 'dist'; ri -r $out", "Remove-Item -Recurse -Force node_modules, dist", "gci . -Recurse | Remove-Item", "gci -Recurse -Filter *.tmp | ri", "gci ~ -Recurse -Include *.tmp | ri", "ls -r *.tmp | % { del $_ }", "gci . -Directory -Recurse | ? { $_.Name -eq 'bin' } | ri -Recurse -Force", "foreach ($d in 'a','b') { ri -r \"$d\\dist\" }", "foreach ($d in gci packages) { ri -r (Join-Path $d.FullName 'dist') }", "cd packages\\x; ri -r dist", "if (Test-Path dist) { Remove-Item dist -Recurse -Force }", "[IO.Directory]::Delete('build', $true)", "(Get-Item a).Delete()", "Remove-Item -Recurse $env:TEMP\\x", "Remove-Item -Recurse \"$env:TEMP\\x\\*\"", "Remove-Item -Recurse \"$PSScriptRoot\\dist\"", "Remove-Item -Recurse HKCU:\\Software\\x", "cmd /c rd /s /q dist", "cmd /c \"cd web && rd /s /q dist\"", "Set-Location C:\\Users\\me\\app; Remove-Item -Recurse dist", "@'\ncd ~\nri -r *\n'@ | Set-Content a.ps1", "'cd ~; ri -r *'", "Remove-Item C:\\Users\\me\\a.txt", "Get-ChildItem C:\\Users\\me"]);
});

test("bypass: a recursive delete whose target the command does not tell is asked about", () => {
  all("Bash", WIN, "ask", ["rm -rf \"$X\"", "rm -rf $X/*", "rm -rf \"$X\"/", "rm -rf ~/$X", "rm -rf /$X", "rm -rf $(cat list.txt)", "cat list.txt | xargs rm -rf", "cd \"$X\" && rm -rf *", "f() { rm -rf \"$1\"; }; f dist", "for f in $LIST; do rm -rf \"$f\"; done", "rm -rf \"$X/Users\"", "rm -rf ${X:-dist}", "find $X -delete"]);
  all("PowerShell", WIN, "ask", ["Remove-Item -Recurse $x", "Remove-Item -Recurse \"$x\\*\"", "[IO.Directory]::Delete($x, $true)", "ri -r (Get-Content a.txt)", "gci $x -Recurse | Remove-Item", "Remove-Item -Recurse \"$HOME\\$x\"", "cd $x; ri -r *", "Remove-Item @x -Recurse"]);
  all("PowerShell", WIN, "ask", ["Remove-Item -Recurse -Force .\\out", "$out='dist'; Remove-Item -Recurse $out"], EVERY.slice(1));
});

test("a long or odd command is read quickly and never breaks the check", () => {
  const started = Date.now();
  for (const c of ["$(".repeat(5000), "rm -rf " + "{a,b}".repeat(60), "rm -rf " + "$(echo ".repeat(300), "\"$(".repeat(500), "ri -r " + "($x + ".repeat(300), "for x in {a,b,c}{a,b,c}{a,b,c}{a,b,c}; do rm -rf $x$x$x; done", "(".repeat(20000), "'", "\"", "`", "\\", "<<E", "x".repeat(200000), "rm -rf " + "a ".repeat(20000), "${".repeat(3000), "((".repeat(3000) + "\"".repeat(3001), "@'\n", "[".repeat(5000), "a=$a$a$a;".repeat(500)]) for (const tool of ["Bash", "PowerShell"]) judge(tool, c, WIN);
  assert.ok(Date.now() - started < 5000, `${Date.now() - started} ms`);
});

test("the files Claude Code writes for itself are known, and nothing beside them", () => {
  const own = m.engineOwnedWritable({ configDir: "C:\\data\\cfg", tempDir: "C:\\T", platform: "win32", realpath: () => null });
  for (const f of ["C:\\data\\cfg\\plans\\a.md", "C:\\data\\cfg\\projects\\p\\memory\\a.md", "C:\\T\\claude\\s\\249008992827\\scratchpad\\a.js", "C:\\T\\claude\\p\\id\\scratchpad\\x\\a.js"]) assert.equal(own(f), true, f);
  for (const f of ["C:\\data\\cfg\\settings.json", "C:\\data\\cfg\\plans\\a.js", "C:\\data\\cfg\\projects\\p\\a.md", "C:\\T\\a.md", "C:\\T\\claude\\a.md", "C:\\T\\x\\scratchpad\\a.js", "C:\\data\\cfg2\\plans\\a.md"]) assert.equal(own(f), false, f);
});
