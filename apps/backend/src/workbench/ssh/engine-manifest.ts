// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function tarballUrl(source, artifact, version4) {
  let name40 = artifact.package.split("/").pop();
  return `${source.registry.replace(/\/+$/, "")}/${artifact.package}/-/${name40}-${version4}.tgz`;
}
function remoteEngineDir(version4) {
  return `~/.fluxgate/remote/engine/${version4}`;
}
function isValidSha256(v10) {
  return typeof v10 == "string" && /^[0-9a-f]{64}$/.test(v10);
}
function isValidVersion(v10) {
  return /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?$/.test(v10);
}
let pkg, PINNED_ENGINE;

    pkg = (platform2, sha2566, sizeBytes) => ({
      package: `@anthropic-ai/claude-agent-sdk-${platform2}`,
      file: "package/claude",
      sha256: sha2566,
      sizeBytes
    }), PINNED_ENGINE = {
      claudeCodeVersion: "2.1.329",
      sdkVersion: "0.3.329",
      artifacts: {
        "linux-x64": pkg("linux-x64", "30e2724e2aecb1bf5dc9f3130901afb71c5fa229051c190a6d7ad9aff6378d6d", 377545232),
        "linux-arm64": pkg("linux-arm64", "8489e2c7ba7846b4681b84e559fed4ed5bb265e129e21dc9de9e322157fb2bea", 376366520),
        "linux-x64-musl": pkg("linux-x64-musl", "1ad6247ddadb174a78ce065483d860e4287f60710eabeb60ccde8b125dc8ee2f", 363908360),
        "linux-arm64-musl": pkg("linux-arm64-musl", "9fbb58c26c2589620d365e6c6d495137854e4dcff30d9f6c732cd355cae4618c", 361460680),
        "darwin-x64": pkg("darwin-x64", "681ae87ba919ea16761d522ca25afa4639914bda6d5cf89a6ac4898406856db1", 375107968),
        "darwin-arm64": pkg("darwin-arm64", "8c1729568b19cdadedd0a978bf692f9f279ef554c8a333c4e132b94fd8725550", 360277120)
      },
      sources: [{ id: "npmjs", registry: "https://registry.npmjs.org" }]
    };

export { PINNED_ENGINE, isValidSha256, isValidVersion, pkg, remoteEngineDir, tarballUrl };
