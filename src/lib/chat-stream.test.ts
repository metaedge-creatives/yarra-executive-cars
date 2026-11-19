import { expect, it } from "vitest";
import { readChatReply } from "./chat-stream";
const stream = (chunks: string[]) => new ReadableStream<Uint8Array>({ start(controller) { for (const chunk of chunks) controller.enqueue(new TextEncoder().encode(chunk)); controller.close(); } });
it("reads split frames and the final frame without a newline", async () => {
  const result = await readChatReply(stream(['data: {"choices":[{"delta":{"content":"Hello! "}}]}\n', 'data: {"choices":[{"delta":{"con', 'tent":"How can we help?"},"finish_reason":"stop"}]}']));
  expect(result).toBe("Hello! How can we help?");
});
it("never saves a token-truncated reply", async () => {
  await expect(readChatReply(stream(['data: {"choices":[{"delta":{"content":"Hello! Welcome to Y"},"finish_reason":"length"}]}\n']))).rejects.toThrow("cut short");
});
it("rejects disconnected streams rather than presenting partial text", async () => {
  await expect(readChatReply(stream(['data: {"choices":[{"delta":{"content":"Hello! Welcome to"}}]}\n']))).rejects.toThrow("interrupted");
});
it("stops on provider refusals", async () => {
  await expect(readChatReply(stream(['data: {"choices":[{"delta":{},"finish_reason":"content_filter"}]}\n']))).rejects.toThrow("could not answer");
});