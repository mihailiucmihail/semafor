export function origin(request: Request) {
  const env = process.env.APP_URL;
  if (env) return env.replace(/\/$/, "");
  const u = new URL(request.url);
  const proto = request.headers.get("x-forwarded-proto") || u.protocol.replace(":", "");
  return `${proto}://${request.headers.get("x-forwarded-host") || u.host}`;
}

