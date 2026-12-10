const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

export async function createOrder(order) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer: order.customer,
        items: order.items.map(({ id, quantity }) => ({ id, quantity })),
      }),
    })
  } catch {
    throw new Error('The order service is unavailable. Start the Dashora API and try again.')
  }
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'The order could not be placed.')
  return result.order
}
