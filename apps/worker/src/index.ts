import { errorResponse } from "./errors";
import { createLink } from "./links";
import { isReservedSlug } from "./reserved-slugs";
import { isValidSlug, parseHttpUrl } from "./validation";

export default {
  async fetch(request, env): Promise<Response> {
    try {
      return await handleRequest(request, env);
    } catch (error) {
      console.error(error);
      return errorResponse("internal_error");
    }
  },
} satisfies ExportedHandler<Env>;

async function handleRequest(request: Request, env: Env): Promise<Response> {
  const { pathname } = new URL(request.url);

  if (request.method === "GET" && pathname === "/api/health") {
    return Response.json({ ok: true });
  }

  if (request.method === "POST" && pathname === "/api/links") {
    return handleCreateLink(request, env);
  }

  return errorResponse("not_found");
}

async function handleCreateLink(request: Request, env: Env): Promise<Response> {
  const body = await request.json<{ slug?: unknown; url?: unknown } | null>().catch(() => null);

  const slug = body?.slug;
  if (!isValidSlug(slug)) {
    return errorResponse("invalid_slug");
  }
  if (isReservedSlug(slug)) {
    return errorResponse("reserved_slug");
  }

  const url = parseHttpUrl(body?.url);
  if (!url) {
    return errorResponse("invalid_url");
  }

  const created = await createLink(env.LINKS, slug, url);
  if (!created) {
    return errorResponse("slug_taken");
  }

  const shortUrl = new URL(`/${slug}`, request.url).href;
  return Response.json({ shortUrl }, { status: 201 });
}
