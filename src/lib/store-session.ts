import type { SupabaseClient } from "@supabase/supabase-js";

/** Only authoritative authentication failures clear a session, never offline/5xx failures. */
export function isInvalidStoreSession(error: { status?: number | undefined; code?: string | undefined } | null): boolean {
  return !!error && (error.status === 401 || ["user_not_found", "session_not_found", "refresh_token_not_found", "refresh_token_already_used", "bad_jwt"].includes(error.code ?? ""));
}

export function startStoreSessionSync(
  client: SupabaseClient,
  onInvalid: () => void,
  onIdentityChange: () => void,
) {
  let stopped = false;
  let checking = false;
  let syncedUser = "";
  let deferred: ReturnType<typeof setTimeout> | undefined;

  const check = async () => {
    if (stopped || checking || document.visibilityState === "hidden") return;
    checking = true;
    try {
      const { data: { session } } = await client.auth.getSession();
      if (!session || stopped) return;
      // getUser contacts Auth: a locally cached JWT alone cannot prove the user still exists.
      const { data: { user }, error } = await client.auth.getUser();
      if (stopped) return;
      if (isInvalidStoreSession(error)) {
        const { data: latest } = await client.auth.getSession();
        if (latest.session?.access_token !== session.access_token || stopped) return;
        onInvalid();
        await client.auth.signOut({ scope: "local" });
        syncedUser = "";
      } else if (!error && user?.id === session.user.id && syncedUser !== user.id) {
        // Server-side RPC inserts only a missing row; it never overwrites saved details.
        const { error: profileError } = await client.rpc("ensure_current_profile");
        if (!profileError && !stopped) syncedUser = user.id;
      }
    } catch {
      // An unavailable network is not evidence that an account was deleted.
    } finally {
      checking = false;
    }
  };
  const schedule = () => {
    if (deferred) clearTimeout(deferred);
    deferred = setTimeout(() => { void check(); }, 0);
  };
  const { data } = client.auth.onAuthStateChange((event) => {
    // Never await an Auth method inside its event callback (Auth holds a lock).
    if (event === "SIGNED_OUT") { syncedUser = ""; onIdentityChange(); }
    if (event === "SIGNED_IN" || event === "USER_UPDATED") { onIdentityChange(); schedule(); }
    if (event === "TOKEN_REFRESHED" || event === "INITIAL_SESSION") schedule();
  });
  const timer = setInterval(() => { void check(); }, 30_000);
  document.addEventListener("visibilitychange", schedule);
  window.addEventListener("focus", schedule);
  window.addEventListener("online", schedule);
  schedule();
  return () => {
    stopped = true;
    clearInterval(timer);
    if (deferred) clearTimeout(deferred);
    data.subscription.unsubscribe();
    document.removeEventListener("visibilitychange", schedule);
    window.removeEventListener("focus", schedule);
    window.removeEventListener("online", schedule);
  };
}