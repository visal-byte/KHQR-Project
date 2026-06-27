import { useState } from 'react'
import { checkout } from '../api/orders'

export default function OrderForm({ onOrderCreated }) {
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState('USD')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    const parsed = parseFloat(amount)
    if (!parsed || parsed <= 0) {
      setError('Please enter a valid amount greater than 0.')
      return
    }
    setError(null)
    setLoading(true)
    try {
      const order = await checkout({ amount: parsed, currency })
      onOrderCreated(order)
    } catch (err) {
      setError(err.message || 'Something went wrong. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <p className="section-label">New Order</p>
      <h2 style={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 28 }}>
        Enter Payment Details
      </h2>

      <form onSubmit={handleSubmit}>
        {/* Currency Toggle */}
        <div className="form-group">
          <label className="form-label">Currency</label>
          <div className="currency-toggle">
            <button
              type="button"
              id="btn-usd"
              className={currency === 'USD' ? 'active' : ''}
              onClick={() => setCurrency('USD')}
            >
              🇺🇸 USD
            </button>
            <button
              type="button"
              id="btn-khr"
              className={currency === 'KHR' ? 'active' : ''}
              onClick={() => setCurrency('KHR')}
            >
              🇰🇭 KHR រៀល
            </button>
          </div>
        </div>

        {/* Amount */}
        <div className="form-group">
          <label className="form-label" htmlFor="amount-input">Amount</label>
          <div className="amount-wrapper">
            <span className="currency-badge">
              {currency === 'USD' ? '$' : '៛'}
            </span>
            <input
              id="amount-input"
              className="amount-input"
              type="number"
              min="0"
              step="0.01"
              placeholder={currency === 'USD' ? '0.00' : '0'}
              value={amount}
              onChange={e => setAmount(e.target.value)}
              autoFocus
            />
          </div>
        </div>

        {error && <div className="error-box">⚠ {error}</div>}

        <button
          id="btn-checkout"
          type="submit"
          className="btn-primary"
          disabled={loading || !amount}
        >
          {loading ? (
            <><div className="spinner" /> Generating KHQR...</>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="3" height="3" />
                <rect x="18" y="18" width="3" height="3" />
              </svg>
              Generate KHQR Code
            </>
          )}
        </button>
      </form>

      <div className="divider" />
      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
        Powered by NBC Bakong · SIT Environment
      </p>
    </div>
  )
}
