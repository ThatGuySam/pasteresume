import vue from '@astrojs/vue'
import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://pasteresume.com',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [vue()],
  // Pages may only talk to this site, so a resume cannot be sent anywhere else.
  security: {
    csp: {
      directives: ["default-src 'self'", "connect-src 'self'", "img-src 'self' data:", "font-src 'self' data:", "worker-src 'self' blob:", "object-src 'none'", "base-uri 'self'", "form-action 'self'"],
      scriptDirective: { resources: ["'self'"] },
    },
  },
})
