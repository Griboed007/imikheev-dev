import { buildLlmsTxt } from "@/lib/llms";

/** Built once at build time; content/ changes ship with a deploy anyway (018). */
export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  return new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
