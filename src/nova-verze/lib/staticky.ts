// Statické výkresy se vloží jako hotové HTML: React je pak nemusí hydratovat element po elementu.
import type { ReactElement } from "react";
export async function html(el: ReactElement) {
  const { renderToStaticMarkup } = await import("react-dom/server");
  return renderToStaticMarkup(el);
}
