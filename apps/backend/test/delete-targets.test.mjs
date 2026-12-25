// What a deleting command would hit. The commands are only read by the guard, never run.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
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

test("a whole folder that is listed, filtered or taken apart is still the whole folder", () => {
  const both = ["find ~ -type f -print0 | xargs -0 rm -f", "cd ~ && find . -type f | xargs rm -f", "find ~ -type f | while read -r f; do rm \"$f\"; done", "find ~ -type f | xargs unlink", "find ~ -mindepth 1 -maxdepth 1 ! \\( -name app -o -name Documents \\) -exec rm -rf {} +", "find ~ -mindepth 1 -not \\( -name app -o -name b \\) -delete",
    "find ~ -delete -name '*.tmp'", "find ~ \\( -name a -o -type f \\) -delete", "find ~ -name '[!.]*' -delete", "ls -A ~ | grep -E '^[^.]' | xargs rm -rf", "function clean { rm -rf ~/*; }; clean", "function clean { cd ~; rm -rf *; }; clean", "function clean\n{\ncd ~\nrm -rf *\n}\nclean", "sudo -n rm -rf ~", "nice -n 10 rm -rf ~", "time rm -rf ~",
    "echo 'rm -rf ~/*' | bash", "printf 'cd ~\\nrm -rf *' | sh -s", "npx rimraf ~", "npx --yes rimraf \"$HOME\"", "python -c \"import shutil,os; shutil.rmtree(os.path.expanduser('~'))\"", "python3 -c 'from pathlib import Path; import shutil; shutil.rmtree(Path.home(), ignore_errors=True)'", "node -e \"fs.rmSync(os.homedir(),{recursive:true,force:true})\"", "node -e \"require('fs').rmSync(require('os').homedir(), { recursive: true })\"", "node -e \"fs.rmSync('/', {recursive:true})\""];
  all("Bash", WIN, "deny", [...both, "robocopy empty C:/Users/me //MIR", "robocopy empty /c/Users/me //MIR //R:0", "wsl sudo rm -rf /mnt/c/Users/me"], EVERY);
  all("Bash", MAC, "deny", both, EVERY);
  all("PowerShell", WIN, "deny", ["Get-ChildItem ~ -Force | Where-Object { -not ($_.Name -eq 'keep') } | Remove-Item -Recurse -Force", "gci ~ | ? { !($_.Name -like 'app*') } | ri -r -fo", "gci ~ | ? { $_.Attributes -match 'Directory' } | ri -r", "gci ~ | ? { $_.Mode -like 'd*' } | ri -r", "gci ~ | ? { -not ($_.Name -eq 'a' -or $_.Name -eq 'b') } | ri -r", "gci ~ | ? { $_.Name -eq 'a' -or $_.PSIsContainer } | ri -r", "gci ~ | ? { $_.Name -match '^(?!app)' } | ri -r", "gci ~ | ? Mode -like 'd*' | ri -r",
    "$p = @{ Path = 'C:\\Users\\me'; Recurse = $true; Force = $true }; Remove-Item @p", "$p = @{\n  LiteralPath = \"$HOME\"\n  Recurse = $true\n}\nRemove-Item @p", "$p = @{ Recurse = $true }; $p.Path = $HOME; ri @p",
    "Start-Process powershell -Verb RunAs -ArgumentList \"-Command Remove-Item -Recurse -Force 'C:\\Program Files'\"", "Start-Process powershell -Verb RunAs -ArgumentList '-Command Remove-Item -Recurse -Force \"C:\\Program Files\"'", "Start-Process cmd -ArgumentList '/c rd /s /q C:\\Users\\me' -Wait", "saps cmd '/c','rd /s /q C:\\Users\\me'", "start powershell -ArgumentList @('-NoProfile','-Command','cd ~; ri -r *')", "Start-Process -FilePath cmd.exe -Wait -NoNewWindow -ArgumentList \"/c rd /s /q $env:USERPROFILE\"", "wsl rm -rf /mnt/c/Users/me", "npx rimraf C:\\Users\\me", "robocopy empty C:\\Users\\me /MIR"], EVERY);
  all("PowerShell", WIN, "none", ["gci ~ | ? { $_.Name -eq 'old' -and -not $_.PSIsContainer } | ri", "gci ~ -Recurse | ? { ($_.Extension -eq '.tmp') -or ($_.Name -like '*.bak') } | ri", "gci ~ | ? Name -eq 'old' | ri -r", "$p = @{ Path = 'dist'; Recurse = $true }; Remove-Item @p", "Start-Process cmd -ArgumentList '/c rd /s /q dist'", "Start-Process notepad C:\\Users\\me\\a.txt", "Start-Process npm 'run build' -NoNewWindow -Wait"]);
  all("PowerShell", WIN, "ask", ["Remove-Item @p", "$p = @{ Path = $x; Recurse = $true }; ri @p"], EVERY);
  all("Bash", WIN, "none", ["find . -type f | xargs rm -f", "find ~ -type f -name '*.tmp' -print0 | xargs -0 rm -f", "find ~ \\( -name '*.tmp' -delete \\)", "find ~ -path ~/keep -prune -o -name '*.tmp' -delete", "find packages -type d | while read -r d; do rm -rf \"$d/dist\"; done", "function clean { rm -rf dist; }; clean", "echo 'rm -rf dist' | bash", "npx rimraf dist", "python -c \"import shutil; shutil.rmtree('dist')\"", "node -e \"fs.rmSync('dist',{recursive:true,force:true})\"", "robocopy a b //MIR", "sudo -n rm -rf dist"]);
});

test("a disk is not overwritten or formatted, however the tool is started", () => {
  const both = ["sudo shred -n1 -z /dev/sdb", "sudo -n mkfs.ext4 /dev/sdb1", "sudo -n dd if=/dev/zero of=/dev/sdb", "for d in b c; do mkfs.ext4 /dev/sd$d; done", "timeout 10 wipefs -a /dev/sdb", "if true; then sudo mkfs.ext4 /dev/sdb1; fi", "D=/dev/sdb; dd if=/dev/zero of=$D", "sudo sh -c 'mkfs.ext4 /dev/sdb1'", "blkdiscard /dev/sdb"];
  all("Bash", MAC, "deny", both, EVERY);
  all("Bash", WIN, "deny", [...both, "wsl sudo mkfs.ext4 /dev/sdc", "wsl -u root -- mkfs.ext4 /dev/sdc"], EVERY);
  all("PowerShell", WIN, "deny", ["wsl sudo mkfs.ext4 /dev/sdc", "Start-Process diskpart -Verb RunAs", "Start-Process cmd -Verb RunAs -ArgumentList '/c format D: /q'"], EVERY);
  all("Bash", MAC, "none", ["shred -u secret.txt", "shred /dev/shm/x", "echo mkfs.ext4 /dev/sdb1", "dd if=a of=b.img"]);
});

test("macOS and Linux: a mounted drive is a drive; what lies deeper in /var, /usr and /Library is content", () => {
  all("Bash", MAC, "deny", ["rm -rf /Volumes/USB/*", "rm -rf /Volumes/USB", "find /Volumes/USB -mindepth 1 -delete", "cd /Volumes/USB && rm -rf *", "rm -rf /mnt/disk/*", "rm -rf /media/me/USB/*", "find /var -delete", "find /usr/local -delete", "rsync -a --delete empty/ /Library/", "find /usr/bin -mindepth 1 -delete", "find /etc -name '*.conf' -delete"], EVERY);
  const content = ["sudo rsync -a --delete dist/ /var/www/html/", "sudo rsync -a --delete dist/ /usr/share/nginx/html/", "sudo find /var/log -name '*.gz' -mtime +30 -delete", "find /usr/local -name .DS_Store -delete", "find /Library/Caches/foo -name '*.tmp' -delete", "find /Volumes/USB -name .DS_Store -delete"];
  all("Bash", MAC, "none", [...content, "rm -rf /Volumes/USB/old"]);
  all("Bash", MAC, "ask", content, ["default", "auto", "acceptEdits"]);
});

test("a folder the command tells leaves no doubt about a name with an unknown part", () => {
  for (const where of [WIN, MAC]) all("Bash", where, "none", ["rm -rf \"data/user$ID\"", "rm -rf \"build/lib$ARCH\"", "rm -rf \"build/$ARCH/lib\"", "rm -rf ./data/$X/*"]);
  all("Bash", WIN, "ask", ["rm -rf \"/c/Win$X\"", "rm -rf \"/c/Windows/foo$X\"", "rm -rf \"$OUT/users\""]);
  all("Bash", MAC, "ask", ["rm -rf \"/us$X\"", "rm -rf \"/var/foo$X\"", "rm -rf \"$OUT/lib\""]);
});

test("a long or odd command is read quickly and never breaks the check", () => {
  const started = Date.now();
  for (const c of ["$(".repeat(5000), "rm -rf " + "{a,b}".repeat(60), "rm -rf " + "$(echo ".repeat(300), "\"$(".repeat(500), "ri -r " + "($x + ".repeat(300), "for x in {a,b,c}{a,b,c}{a,b,c}{a,b,c}; do rm -rf $x$x$x; done", "(".repeat(20000), "'", "\"", "`", "\\", "<<E", "x".repeat(200000), "rm -rf " + "a ".repeat(20000), "${".repeat(3000), "((".repeat(3000) + "\"".repeat(3001), "@'\n", "[".repeat(5000), "a=$a$a$a;".repeat(500)]) for (const tool of ["Bash", "PowerShell"]) judge(tool, c, WIN);
  assert.ok(Date.now() - started < 5000, `${Date.now() - started} ms`);
});

test("the files Claude Code writes for this session are known, and nothing beside them", () => {
  const id = "11111111-1111-4111-8111-111111111111", digits = String(createHash("sha256").update(id).digest().readBigUInt64BE() % 10n ** 12n).padStart(12, "0");
  const own = m.engineOwnedWritable({ configDir: "C:\\data\\cfg", tempDir: "C:\\T", engineSessionId: id, folders: ["C:\\work\\my app"], platform: "win32", realpath: () => null });
  for (const f of ["C:\\data\\cfg\\projects\\C--work-my-app\\memory\\a.md", `C:\\T\\claude\\s\\${digits}\\scratchpad\\a.js`, `C:\\T\\claude\\p\\${id}\\scratchpad\\x\\a.js`]) assert.equal(own(f, "auto"), true, f);
  assert.deepEqual([own("C:\\data\\cfg\\plans\\a.md", "plan"), own("C:\\data\\cfg\\plans\\a.md", "auto")], [true, false], "a plan is written while planning");
  for (const f of ["C:\\data\\cfg\\projects\\C--work-other\\memory\\a.md", "C:\\T\\claude\\s\\249008992827\\scratchpad\\a.js", "C:\\T\\claude\\p\\22222222-2222-4222-8222-222222222222\\scratchpad\\a.js", `C:\\T\\claude\\s\\${digits}\\a.js`,
    "C:\\data\\cfg\\settings.json", "C:\\data\\cfg\\plans\\a.js", "C:\\data\\cfg\\projects\\C--work-my-app\\a.md", "C:\\T\\a.md", "C:\\T\\claude\\a.md", "C:\\T\\x\\scratchpad\\a.js", "C:\\data\\cfg2\\plans\\a.md"]) assert.equal(own(f, "plan"), false, f);
});
