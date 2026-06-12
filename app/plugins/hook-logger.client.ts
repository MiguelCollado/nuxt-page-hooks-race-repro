export default defineNuxtPlugin((nuxtApp) => {
  const w = window as unknown as { __hookLog: string[] }
  w.__hookLog = []
  const log = (name: string) => () => {
    const line = `${performance.now() | 0}ms ${name}`
    w.__hookLog.push(line)
    // eslint-disable-next-line no-console
    console.log('[hook]', line)
  }
  for (const h of ['page:start', 'page:finish'] as const) {
    nuxtApp.hook(h, log(h))
  }
})
