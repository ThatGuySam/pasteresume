// Pages are static files. This only fixes addresses and adds headers.
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
}

const headers = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin',
  'X-Frame-Options': 'DENY',
}

// Version 1 published pages from its site template.
const removed = /^\/(?:blog|landing|category|tag)(?:\/|$)|^\/rss(?:\.xml)?$/

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.hostname === 'www.pasteresume.com') {
      url.hostname = 'pasteresume.com'
      return Response.redirect(url.href, 301)
    }
    if (url.pathname === '/terms') return Response.redirect(new URL('/privacy', url).href, 301)
    if (removed.test(url.pathname)) return Response.redirect(new URL('/', url).href, 301)

    const asset = await env.ASSETS.fetch(request)
    const response = new Response(asset.body, asset)
    for (const [name, value] of Object.entries(headers)) response.headers.set(name, value)
    if (url.pathname.startsWith('/_astro/')) {
      // These names change with their content, so a found file is good for a year.
      // A missing one may only be mid-release, so nobody may remember that.
      const found = asset.status === 200 || asset.status === 304
      response.headers.set('Cache-Control', found ? 'public, max-age=31536000, immutable' : 'no-store')
    }
    if (url.hostname !== 'pasteresume.com') response.headers.set('X-Robots-Tag', 'noindex')
    return response
  },
}
