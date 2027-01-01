export async function onRequestError(
  error: unknown,
  request: { path: string; method: string },
  context: { routerKind: string; routePath: string; routeType: string }
) {
  const digest =
    typeof error === "object" && error !== null && "digest" in error
      ? String((error as { digest: unknown }).digest)
      : undefined;

  // One structured JSON line per server error. Never log headers, cookies, bodies, or query strings.
  console.error(
    JSON.stringify({
      level: "error",
      event: "request_error",
      digest,
      path: request.path.split("?")[0],
      method: request.method,
      routePath: context.routePath,
      routeType: context.routeType,
    })
  );
}
