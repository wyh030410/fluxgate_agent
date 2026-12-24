// Well-known MCP servers to start from. Picking one only fills in the form for a new server; nothing is contacted.
// Names and addresses are the ones in the vendors' own documentation (looked up 2026-12-24, address above each entry).
// Left out: Figma and Vercel (they accept only apps on their own list), Hugging Face (its page names no transport),
// GitHub (the app does not offer a GitHub connection; the owner's decision).
export const MCP_CATALOG = [
  // https://learn.microsoft.com/en-us/training/support/mcp
  { id: 'microsoft-learn', title: 'Microsoft Learn', access: 'open', transport: 'http', url: 'https://learn.microsoft.com/api/mcp' },
  // https://developers.cloudflare.com/agents/model-context-protocol/mcp-servers-for-cloudflare/
  { id: 'cloudflare-docs', title: 'Cloudflare Docs', access: 'open', transport: 'http', url: 'https://docs.mcp.cloudflare.com/mcp' },
  // https://github.com/upstash/context7 (works without a key within limits; a key goes into the Authorization header)
  { id: 'context7', title: 'Context7', access: 'open', transport: 'http', url: 'https://mcp.context7.com/mcp' },
  // https://developers.notion.com/docs/get-started-with-mcp
  { id: 'notion', title: 'Notion', access: 'signIn', transport: 'http', url: 'https://mcp.notion.com/mcp' },
  // https://linear.app/docs/mcp
  { id: 'linear', title: 'Linear', access: 'signIn', transport: 'http', url: 'https://mcp.linear.app/mcp' },
  // https://support.atlassian.com/atlassian-rovo-mcp-server/docs/getting-started-with-the-atlassian-remote-mcp-server/
  { id: 'atlassian', title: 'Atlassian', access: 'signIn', transport: 'http', url: 'https://mcp.atlassian.com/v2/mcp' },
  // https://mcp.sentry.dev/
  { id: 'sentry', title: 'Sentry', access: 'signIn', transport: 'http', url: 'https://mcp.sentry.dev/mcp' },
  // https://supabase.com/docs/guides/getting-started/mcp
  { id: 'supabase', title: 'Supabase', access: 'signIn', transport: 'http', url: 'https://mcp.supabase.com/mcp' },
  // https://docs.stripe.com/mcp
  { id: 'stripe', title: 'Stripe', access: 'signIn', transport: 'http', url: 'https://mcp.stripe.com' },
  // https://github.com/microsoft/playwright-mcp
  { id: 'playwright', title: 'Playwright', access: 'local', transport: 'stdio', command: 'npx', args: ['@playwright/mcp@latest'] },
  // https://github.com/ChromeDevTools/chrome-devtools-mcp (its usage statistics are on by default; the last word turns them off)
  { id: 'chrome-devtools', title: 'Chrome DevTools', access: 'local', transport: 'stdio', command: 'npx', args: ['-y', 'chrome-devtools-mcp@latest', '--no-usage-statistics'] }
];

/** The start of a form, in the shape of a stored server. */
export const presetOf = entry => ({ name: entry.id, transport: entry.transport, command: entry.command, args: entry.args, url: entry.url, enabled: true });
