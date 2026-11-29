// ============================================
// Let's Math-Trip! — Health Check Endpoint
// Lightweight Nitro API route
// ============================================
export default defineEventHandler(() => {
  return {
    status: 'ok',
    app: "Let's Math-Trip!",
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  }
})
