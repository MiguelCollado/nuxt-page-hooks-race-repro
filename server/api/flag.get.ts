export default defineEventHandler(async () => {
  await new Promise(resolve => setTimeout(resolve, 30))
  return { value: true }
})
