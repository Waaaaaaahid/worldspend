const BACKEND_URL = (process.env.BACKEND_API_URL || "https://worldspend-api.onrender.com").replace(/\/$/, "");

export async function proxyToBackend(request: Request, path: string): Promise<Response> {
  const headers = new Headers();
  for (const name of ["content-type", "accept", "cookie", "user-agent", "x-forwarded-for", "x-real-ip", "x-request-id"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  const method = request.method.toUpperCase();
  const body = method === "GET" || method === "HEAD" ? undefined : await request.arrayBuffer();

  try {
    const upstream = await fetch(`${BACKEND_URL}${path}`, {
      method,
      headers,
      body,
      cache: "no-store",
      redirect: "manual",
    });

    const responseHeaders = new Headers();
    for (const name of ["content-type", "cache-control", "set-cookie"]) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("[BACKEND_PROXY_ERROR]", path, error);
    return Response.json({ error: "Backend service is unavailable. Please try again shortly." }, { status: 502 });
  }
}
