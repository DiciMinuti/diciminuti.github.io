// esbuild injects this local operation only into the two example entry points.
// No global API changes, service worker, storage, network writes or credentials.
export function respond(handle: (path: string, options?: RequestInit) => Promise<unknown>) {
  return async (path: string, options?: RequestInit) => {
    try {
      options?.signal?.throwIfAborted()
      return Response.json(await handle(path, options))
    } catch (e) {
      return Response.json({ error: e instanceof Error ? e.message : 'Try again.' }, { status: 400 })
    }
  }
}
