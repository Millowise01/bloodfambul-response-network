const SHELL_WORKER = "/sw.js";

/**
 * Registers the offline app-shell worker in production builds only.
 * Refused (and any existing shell worker removed) in dev, inside an iframe
 * such as an editor preview, or when the URL has ?sw=off.
 */
export async function registerOfflineSupport() {
  if (!("serviceWorker" in navigator)) return;
  const refused =
    !import.meta.env.PROD ||
    window.self !== window.top ||
    new URLSearchParams(window.location.search).get("sw") === "off";
  if (refused) {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      regs
        .filter((r) =>
          [r.active, r.waiting, r.installing].some((w) => w?.scriptURL.endsWith(SHELL_WORKER)),
        )
        .map((r) => r.unregister()),
    );
    return;
  }
  await navigator.serviceWorker.register(SHELL_WORKER, { scope: "/" });
}
