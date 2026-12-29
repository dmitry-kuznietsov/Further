import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import {englishEdition} from './scripts/english.ts'

export default defineConfig(({mode})=>({
  base: '/Further/',
  publicDir: false,
  plugins:[mode==='en'&&englishEdition(),react(), {
    name:'further-dev-ssg',
    configureServer(server) {
      server.middlewares.use(async(req,res,next)=>{
        const url = new URL(req.url || '/', 'http://localhost')
        if (!url.pathname.startsWith('/Further/') || !url.pathname.endsWith('/')) return next()
        if (url.pathname.startsWith('/Further/en/') !== (mode==='en')) return next()
        try {
          const {render,entryFor,redirects} = await server.ssrLoadModule('/src/server.tsx')
          const redirect=redirects[url.pathname.slice('/Further/'.length)+'index.html']
          if(redirect){
            res.setHeader('content-type','text/html;charset=utf-8')
            return res.end(redirect)
          }
          const html = render(url.pathname, '/Further/'+entryFor(url.pathname))
          res.setHeader('content-type','text/html;charset=utf-8')
          res.end(await server.transformIndexHtml(url.pathname,html))
        } catch(e) { next(e) }
      })
    }
  }],
  build: { assetsDir:'static', assetsInlineLimit:10000, target:'es2022' }
}))
