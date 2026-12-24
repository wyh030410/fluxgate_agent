// The Fluxgate sign-in mode of the workbench: the user's personal key as the engines' credential.
//
// "Sign out" of this mode in the workbench settings only pauses it here (the app stays connected);
// connect() resumes it. A key the gateway refused is gone for the whole app (integration/fluxgate.ts).
import { currentModels, getFluxgateStatus, isLoggedIn, onAccountChange, refreshModels, reportKeyRefused, type AccountEvent } from "../../integration/fluxgate";
import { currentKey, currentOwner } from "../../integration/personal-key";
import { defaultModelId } from "../../integration/platform-models";

export interface ChannelStatus {
  ready: boolean;
  /** not_signed_in | personal_key_refused | workbench_disconnected */
  reason: string | null;
  identity: string | null;
  expiresAt: null;
}

class FluxgateChannel {
  private pausedOwner: string | null = null;
  private listeners = new Set<(event: AccountEvent) => void>();
  private unsubscribe = onAccountChange((event) => {
    this.pausedOwner = null;
    this.emit(event);
  });

  onEvent(listener: (event: AccountEvent) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  private emit(event: AccountEvent): void {
    for (const listener of this.listeners) listener(event);
  }
  private paused(): boolean {
    return this.pausedOwner !== null && this.pausedOwner === currentOwner();
  }

  async getToken(): Promise<{ token: string; expiresAt: null } | null> {
    const token = this.paused() ? null : currentKey();
    return token ? { token, expiresAt: null } : null;
  }

  async status(): Promise<ChannelStatus> {
    const { logged_in, account, reconnect } = getFluxgateStatus();
    const reason = reconnect ? "personal_key_refused" : !logged_in ? "not_signed_in" : this.paused() ? "workbench_disconnected" : null;
    return { ready: reason === null, reason, identity: account?.username ?? null, expiresAt: null };
  }

  /** The model list for the workbench's picker (its first entry is the default), or null while it is unknown. */
  catalog(): { models: { id: string; label: string; provider: string }[] } | null {
    const models = this.paused() || !isLoggedIn() ? null : currentModels();
    if (!models) return null;
    const first = defaultModelId(models);
    return { models: [...models.filter((m) => m.id === first), ...models.filter((m) => m.id !== first)].map((m) => ({ ...m, provider: "anthropic" })) };
  }
  async refreshCatalog(): Promise<void> {
    if (!this.paused()) await refreshModels();
  }

  async connect(): Promise<ChannelStatus> {
    this.pausedOwner = null;
    await refreshModels(true);
    return this.status();
  }
  async signOut(): Promise<void> {
    this.pausedOwner = currentKey() ? currentOwner() : null;
  }

  /** After an engine reported an authentication failure: a request with the key shows whether it still works. */
  async checkKey(): Promise<void> {
    await refreshModels();
  }

  /**
   * The gateway refused `token` at its entry. True when a request may be sent once more because another key
   * is in use by now; nothing is replaced on the user's behalf.
   */
  async keyRefused(token: string, code: string): Promise<boolean> {
    await reportKeyRefused(token, code);
    const current = (await this.getToken())?.token;
    return !!current && current !== token;
  }

  dispose(): void {
    this.unsubscribe();
    this.listeners.clear();
  }
}

export { FluxgateChannel };
