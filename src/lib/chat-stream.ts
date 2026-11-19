export async function readChatReply(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "", content = "", finishReason: string | null = null;
  function consume(line: string) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("data:")) return;
    const data = trimmed.slice(5).trim();
    if (!data || data === "[DONE]") return;
    const event = JSON.parse(data);
    if (event.error) throw new Error("The chat assistant could not finish this reply. Please try again later.");
    const choice = event.choices?.[0];
    if (typeof choice?.delta?.content === "string") content += choice.delta.content;
    if (choice?.finish_reason) finishReason = choice.finish_reason;
  }
  try {
    for (;;) {
      const { done, value } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) consume(line);
      if (done) { if (buffer.trim()) consume(buffer); break; }
    }
  } finally { reader.releaseLock(); }
  if (finishReason === "length") throw new Error("The assistant's reply was cut short. Please try again with one question.");
  if (finishReason === "content_filter" || finishReason === "refusal") throw new Error("The assistant could not answer this request.");
  if (finishReason !== "stop" || !content.trim()) throw new Error("The chat reply was interrupted. Please try again later.");
  return content;
}