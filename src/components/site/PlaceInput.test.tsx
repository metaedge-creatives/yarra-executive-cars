import { useState } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ suggest: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => mocks.suggest }));
vi.mock("@/lib/fare.functions", () => ({ suggestPlaces: vi.fn() }));
import { PlaceInput } from "./PlaceInput";
afterEach(() => { cleanup(); vi.useRealTimers(); vi.clearAllMocks(); });
function Field() { const [value, setValue] = useState(""); return <PlaceInput value={value} onValueChange={setValue} aria-label="Address" />; }
it("does not reopen address suggestions when a response arrives after the visitor leaves the field", async () => {
  vi.useFakeTimers();
  let resolve: ((value: { suggestions: string[] }) => void) | undefined;
  mocks.suggest.mockImplementation(() => new Promise(r => { resolve = r; }));
  render(<Field />);
  const input = screen.getByRole("combobox");
  fireEvent.focus(input); fireEvent.change(input, { target: { value: "Melbourne" } });
  await act(async () => { vi.advanceTimersByTime(120); });
  expect(mocks.suggest).toHaveBeenCalledOnce();
  fireEvent.blur(input);
  await act(async () => { vi.advanceTimersByTime(150); });
  await act(async () => { resolve?.({ suggestions: ["Melbourne Airport"] }); });
  expect(input.getAttribute("aria-expanded")).toBe("false");
  fireEvent.focus(input);
  expect(input.getAttribute("aria-expanded")).toBe("true");
});