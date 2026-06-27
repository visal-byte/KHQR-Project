const BASE = '/api/orders'

/**
 * POST /api/orders/checkout
 * @param {{ amount: number, currency: 'USD' | 'KHR' }} payload
 * @returns {Promise<{
 *   orderId: number,
 *   amount: number,
 *   currency: string,
 *   khqrString: string,
 *   md5Hash: string,
 *   status: string,
 *   expiresAtTimestamp: number
 * }>}
 */
export async function checkout(payload) {
  const res = await fetch(`${BASE}/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || 'Checkout failed')
  }
  return res.json()
}

/**
 * GET /api/orders/status/{md5Hash}
 * @param {string} md5Hash
 * @returns {Promise<{ status: 'PENDING' | 'PAID' | 'EXPIRED' }>}
 */
export async function getStatus(md5Hash) {
  const res = await fetch(`${BASE}/status/${md5Hash}`)
  if (!res.ok) throw new Error('Status check failed')
  return res.json()
}
