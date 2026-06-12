import { addPlugin, createResolver, defineNuxtModule } from 'nuxt/kit'

export default defineNuxtModule({
  meta: { name: 'slow-page-start' },
  setup() {
    const { resolve } = createResolver(import.meta.url)
    addPlugin({ src: resolve('./plugin.client'), mode: 'client' })
  },
})
