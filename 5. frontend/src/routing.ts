import { useSyncExternalStore } from "react";

export const routeHref = (path: string) => `#${path}`;
export const currentRoute = () => window.location.hash.slice(1).split("?")[0].replace(/\/+$/, "") || "/";

function subscribe(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return hash.slice(1).split("?")[0].replace(/\/+$/, "") || "/";
}
