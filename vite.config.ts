import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/Further/',
  publicDir: false,
  plugins:[react(), {
    name:'further-dev-ssg',
    configureServer(server) {
      server.middlewares.use(async(req,res,next)=>{
        const url = new URL(req.url || '/', 'http://localhost')
        if (!url.pathname.startsWith('/Further/') || !url.pathname.endsWith('/')) return next()
        try {
          const {render,entryFor} = await server.ssrLoadModule('/src/server.tsx')
          const html = render(url.pathname, '/Further/'+entryFor(url.pathname), '')
          res.setHeader('content-type','text/html;charset=utf-8')
          res.end(await server.transformIndexHtml(url.pathname,html))
        } catch(e) { next(e) }
      })
    }
  }],
  build: { assetsDir:'static', assetsInlineLimit:10000, target:'es2022' }
})
