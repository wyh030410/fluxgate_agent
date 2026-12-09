// Shared fixtures for the mock gateway and for end-to-end tests against a real gateway
// (fluxgate-server tools/desktop-login-e2e can import these through FLUXGATE_AGENT_DIR so the
// two suites stop carrying separate copies).

// The catalog still advertises media and OpenAI entries (as an older gateway would) so tests can
// assert the desktop ignores them and only provisions the Claude entry.
export function studioCatalog(gatewayBaseUrl) {
  return {
    version: "1",
    enabled: true,
    platform_text_enabled: true,
    ...(gatewayBaseUrl ? { gateway_base_url: gatewayBaseUrl } : {}),
    image: [{ id: "image-a", label: "Image A" }],
    video: [{ id: "video-a", label: "Video A" }],
    platform_text: [
      { id: "claude-a", protocol: "anthropic", client_kind: "studio_claude", model: "claude-a" },
      { id: "openai-a", protocol: "openai", client_kind: "studio_openai", model: "openai-a" }
    ]
  };
}

// Same field set and types as the server's desktopUserJSON (numeric id, masked email, avatar_url null).
export function desktopUser() {
  return { id: 1, username: "Ada", email: "a***@example.test", avatar_url: null };
}

export function tokenPayload(access_token, refresh_token) {
  return {
    access_token,
    refresh_token,
    token_type: "Bearer",
    expires_in: 3600,
    access_expires_at: new Date(Date.now() + 3_600_000).toISOString(),
    session_expires_at: new Date(Date.now() + 86_400_000).toISOString(),
    user: desktopUser()
  };
}
