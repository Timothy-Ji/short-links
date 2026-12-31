import { recordClick } from "./analytics";
import { recordAudit } from "./audit";
import { errorResponse } from "./errors";
import { createLink, deleteLink, getLink, listLinks } from "./links";
import { isReservedSlug } from "./reserved-slugs";
import { parseHttpUrl, parseNote, parseSlug } from "./validation";

export default {
  async fetch(request, env, ctx): Promise<Response> {
    try {
      return await handleRequest(request, env, ctx);
    } catch (error) {
      console.error(error);
      return errorResponse("internal_error");
    }
  },
} satisfies ExportedHandler<Env>;

async function handleRequest(
  request: Request<unknown, IncomingRequestCfProperties>,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  const { pathname } = new URL(request.url);

  if (request.method === "GET" && pathname === "/admin/api/links") {
    return Response.json({ links: await listLinks(env.SHORT_LINKS) });
  }

  if (request.method === "POST" && pathname === "/admin/api/links") {
    return handleCreateLink(request, env);
  }

  if (request.method === "DELETE" && pathname.startsWith("/admin/api/links/")) {
    return handleDeleteLink(pathname.slice("/admin/api/links/".length), env);
  }

  // The root path opens the link named "index", if there is one.
  const slug = parseSlug(pathname.slice(1) || "index");
  if (request.method === "GET" && slug) {
    return handleRedirect(slug, request, env, ctx);
  }

  return errorResponse("not_found");
}

async function handleCreateLink(request: Request, env: Env): Promise<Response> {
  const body = await request.json<{ slug?: unknown; url?: unknown; note?: unknown } | null>().catch(() => null);

  const slug = parseSlug(body?.slug);
  if (!slug) {
    return errorResponse("invalid_slug");
  }
  if (isReservedSlug(slug)) {
    return errorResponse("reserved_slug");
  }

  const url = parseHttpUrl(body?.url);
  if (!url) {
    return errorResponse("invalid_url");
  }

  const note = parseNote(body?.note);
  if (note === null) {
    return errorResponse("invalid_note");
  }

  const created = await createLink(env.SHORT_LINKS, slug, url, note);
  if (!created) {
    return errorResponse("slug_taken");
  }
  await recordAudit(env, "created", slug, url);

  const shortUrl = new URL(`/${slug}`, request.url).href;
  return Response.json({ shortUrl }, { status: 201 });
}

async function handleDeleteLink(rawSlug: string, env: Env): Promise<Response> {
  const slug = parseSlug(rawSlug);
  const url = slug && (await deleteLink(env.SHORT_LINKS, slug));
  if (!url) {
    return errorResponse("not_found");
  }
  await recordAudit(env, "deleted", slug, url);

  return new Response(null, { status: 204 });
}

async function handleRedirect(
  slug: string,
  request: Request<unknown, IncomingRequestCfProperties>,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  const url = await getLink(env.SHORT_LINKS, slug);
  if (!url) {
    return errorResponse("not_found");
  }
  ctx.waitUntil(recordClick(request, env, slug));

  return Response.redirect(url, 302);
}
