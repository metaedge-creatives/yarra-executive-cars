import { useEffect, type RefObject } from "react";

/**
 * Copies each admin table's column headings onto its cells as data-label, so
 * narrow screens can show every row as a labelled card instead of sliding sideways.
 */
export function useStackedTables(ref: RefObject<HTMLElement | null>, key: string) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let frame = 0;
    const label = () => {
      frame = 0;
      root.querySelectorAll<HTMLTableElement>("table.admin-stack").forEach((table) => {
        const heads = Array.from(table.tHead?.rows[0]?.cells ?? []).map((c) => c.textContent?.trim() ?? "");
        Array.from(table.tBodies).forEach((body) => Array.from(body.rows).forEach((row) => Array.from(row.cells).forEach((cell, i) => {
          const text = heads[i] ?? "";
          if (cell.getAttribute("data-label") !== text) cell.setAttribute("data-label", text);
        })));
      });
    };
    label();
    const observer = new MutationObserver(() => { if (!frame) frame = requestAnimationFrame(label); });
    observer.observe(root, { childList: true, subtree: true });
    return () => { observer.disconnect(); if (frame) cancelAnimationFrame(frame); };
  }, [ref, key]);
}
