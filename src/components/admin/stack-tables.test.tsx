import { describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";
import { useStackedTables } from "./stack-tables";

describe("useStackedTables", () => {
  it("labels each admin table cell with its column heading", () => {
    const main = document.createElement("main");
    main.innerHTML = `<table class="admin-stack"><thead><tr><th><input type="checkbox"></th><th>Customer</th><th>Total</th></tr></thead><tbody><tr><td><input type="checkbox"></td><td>Jane</td><td>$10</td></tr></tbody></table>`;
    document.body.append(main);
    renderHook(() => useStackedTables({ current: main }, "/admin/invoices"));
    const cells = Array.from(main.querySelectorAll("td")).map((c) => c.getAttribute("data-label"));
    expect(cells).toEqual(["", "Customer", "Total"]);
    main.remove();
  });
});
