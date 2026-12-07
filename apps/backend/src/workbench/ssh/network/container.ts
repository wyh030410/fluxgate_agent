// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function parseContainerProxyCommand(proxyCommand) {
  if (!proxyCommand) return null;
  for (let { kind, re: re6 } of CONTAINER_PATTERNS)
    if (re6.test(proxyCommand))
      return {
        kind,
        containerRef: extractContainerRef(kind, proxyCommand),
        rawCommand: proxyCommand
      };
  return null;
}
function extractContainerRef(kind, cmd) {
  if (kind === "docker_exec") {
    let ref = /docker\s+exec\s+(?:-\S+\s+)*([A-Za-z0-9][A-Za-z0-9_.\-]*)/.exec(cmd)?.[1] ?? null;
    return ref && ref !== "%h" && ref !== "%n" ? ref : null;
  }
  if (kind === "kubectl_exec") {
    let ref = /kubectl\s+exec\s+(?:-\S+\s+(?:\S+\s+)?)*([A-Za-z0-9][A-Za-z0-9_.\-]*)\s+--/.exec(cmd)?.[1] ?? null;
    return ref && ref !== "%h" && ref !== "%n" ? ref : null;
  }
  return null;
}
function containerProxyCommandTemplates() {
  return [
    {
      kind: "docker_exec",
      label: "Docker container (by container name)",
      template: "docker exec -i %h sh"
    },
    {
      kind: "docker_exec",
      label: "Docker container with network namespace (nc via host)",
      template: "docker run -i --rm --network container:%h alpine nc %h %p"
    },
    {
      kind: "kubectl_exec",
      label: "Kubernetes pod (by pod name)",
      template: "kubectl exec -i %h -- sh"
    },
    {
      kind: "kubectl_exec",
      label: "Kubernetes pod in a specific namespace",
      template: "kubectl exec -i -n my-namespace %h -- sh"
    },
    {
      kind: "sshd_inetd",
      label: "Container sshd in inetd mode",
      template: "docker exec -i %h /usr/sbin/sshd -i"
    }
  ];
}
function classifyContainerError(stderr, exitCode) {
  for (let p of CONTAINER_ERROR_PATTERNS)
    if (p.test(stderr, exitCode))
      return { kind: p.kind, guidance: CONTAINER_GUIDANCE[p.kind] };
  return { kind: "unknown", guidance: CONTAINER_GUIDANCE.unknown };
}
let CONTAINER_PATTERNS, CONTAINER_ERROR_PATTERNS, CONTAINER_GUIDANCE;

    CONTAINER_PATTERNS = [
      // docker exec -i <container> sh / bash / nc -s stdio / sshd -i
      { kind: "docker_exec", re: /\bdocker\b.*\bexec\b.*-i\b/ },
      // kubectl exec -i [-n namespace] <pod> -- nc or sh
      { kind: "kubectl_exec", re: /\bkubectl\b.*\bexec\b.*-i\b/ },
      // sshd -i (inetd mode — container sshd accepts on stdin)
      { kind: "sshd_inetd", re: /\bsshd\b.*-i\b/ }
    ];
    CONTAINER_ERROR_PATTERNS = [
      {
        // "Pseudo-terminal will not be allocated because stdin is not a terminal" or container
        // requires interactive login (needs -t but ProxyCommand has only stdin)
        kind: "needs_interactive_login",
        test: (s) => /Pseudo-terminal will not be allocated|not a terminal|interactive.*required/i.test(s)
      },
      {
        // OpenSSH: "Bad packet length <n>" → SSH is talking to something that is not an SSH server
        kind: "bad_packet_length",
        test: (s) => /Bad packet length/i.test(s)
      },
      {
        // docker exit code 125 / 127 (command not found) reported as 65535 on some systems,
        // or kubectl container not found (exit 1 + "container not found" in stderr)
        kind: "exit_65535",
        test: (s, code) => code === 65535 || /container.*not found|no such container|pod.*not found/i.test(s)
      },
      {
        // sshd requires /run/sshd to exist (created by install scripts), absent in minimal images
        kind: "missing_run_sshd",
        test: (s) => /Missing privilege separation directory.*\/run\/sshd|\/run\/sshd.*does not exist/i.test(s)
      },
      {
        // sshd: no host key — container image was not provisioned
        kind: "missing_hostkey",
        test: (s) => /no host.*key.*configured|Could not load host key|Unable to load host key/i.test(s)
      }
    ], CONTAINER_GUIDANCE = {
      needs_interactive_login: "The container requires an interactive login shell. Make the ProxyCommand use `sh` or `bash` instead of a login shell (`-l`), or reconfigure the container sshd to not require a TTY (`PermitTTY yes` without requiring `RequiredAuthentications`). Do not retry with `ssh -t` \u2014 the channel is not a terminal.",
      bad_packet_length: "The SSH client is talking to something that is not an SSH server. Check that the ProxyCommand target (`%h`) resolves to the container, not the host, and that an SSH-compatible daemon is running (not just a plain TCP echo or HTTP server). Try `docker exec -it <container> which sshd` to confirm sshd is installed.",
      exit_65535: "The docker or kubectl command could not find the container or pod. Verify the container name or pod name matches the `%h` value OpenSSH substituted. Run `docker ps` or `kubectl get pods` on the remote host to list running containers.",
      missing_run_sshd: "The sshd in the container is missing its privilege-separation directory `/run/sshd`. Fix the container image with `RUN mkdir -p /run/sshd` in the Dockerfile, or start sshd with `-o UsePrivilegeSeparation=no` for a quick test only. Never set UsePrivilegeSeparation=no in production.",
      missing_hostkey: "The sshd in the container has no host key. Run `ssh-keygen -A` inside the container to generate one, or add it to the Dockerfile: `RUN ssh-keygen -A`. Do not share host keys between containers or copy from the host.",
      unknown: "An unrecognised container SSH error occurred. Try running the ProxyCommand manually from a shell on the same host to see the raw output. Do not modify SSH config or use elevated permissions without understanding the error."
    };

export { CONTAINER_ERROR_PATTERNS, CONTAINER_GUIDANCE, CONTAINER_PATTERNS, classifyContainerError, containerProxyCommandTemplates, extractContainerRef, parseContainerProxyCommand };
