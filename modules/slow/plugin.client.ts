// Mimics @nuxtjs/supabase: a module-registered, pre-enforced plugin with an
// async page:start hook (supabase awaits client.auth.getClaims() per navigation)
export default defineNuxtPlugin({
  name: 'slow-page-start',
  enforce: 'pre',
  setup(nuxtApp) {
    nuxtApp.hook('page:start', async () => {
      ;(window as any).__slowHookRan = (performance.now() | 0)
      await new Promise(resolve => setTimeout(resolve, 150))
    })
  },
})
