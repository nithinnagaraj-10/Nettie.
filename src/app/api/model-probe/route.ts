// TEMPORARY: checks which AI Gateway models this account can use. Remove after selection.
import { generateText } from "ai";
import { guard, errorResponse } from "@/lib/ai/server";

export const maxDuration = 60;

const CANDIDATES = [
  "google/gemini-2.5-flash",
  "google/gemini-3-flash",
  "google/gemini-3.5-flash-lite",
  "google/gemma-4-31b-it",
  "meta/llama-4-maverick",
  "mistral/mistral-large-3",
];

export async function POST(request: Request) {
  try {
    await guard(request);
  } catch (e) {
    return errorResponse(e);
  }
  const results = await Promise.all(
    CANDIDATES.map(async (model) => {
      const t = Date.now();
      try {
        const { text } = await generateText({
          model,
          maxOutputTokens: 200,
          prompt: 'Translate into natural Kannada, reply with only the translation: "The school will remain closed on Monday because of heavy rain."',
        });
        return { model, ok: true, ms: Date.now() - t, text: text.slice(0, 160) };
      } catch (e) {
        const err = e as { name?: string; statusCode?: number; message?: string };
        return { model, ok: false, err: `${err.name}:${err.statusCode ?? ""}:${String(err.message ?? "").slice(0, 70)}` };
      }
    })
  );
  return Response.json(results);
}
