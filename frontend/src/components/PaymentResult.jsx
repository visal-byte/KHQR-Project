export default function PaymentResult({ status, order, onReset }) {
  const isPaid = status === 'PAID'

  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <div className={`result-icon ${isPaid ? 'paid' : 'expired'}`}>
        {isPaid ? '✓' : '✕'}
      </div>

      <h2 className="result-title" style={{ color: isPaid ? 'var(--green)' : 'var(--red)' }}>
        {isPaid ? 'Payment Received!' : 'QR Expired'}
      </h2>
      <p className="result-sub">
        {isPaid
          ? 'The payment was confirmed via Bakong.'
          : 'The QR code has expired. Please generate a new one.'
        }
      </p>

      {order && (
        <div className="result-amount">
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Order #{order.orderId}
          </span>
          <span style={{ fontWeight: 700 }}>
            {order.currency === 'KHR'
              ? `${Number(order.amount).toLocaleString('km-KH')} ៛`
              : `$${Number(order.amount).toFixed(2)}`
            }
          </span>
        </div>
      )}

      <button
        id="btn-new-order"
        className="btn-primary"
        onClick={onReset}
      >
        {isPaid ? '+ New Order' : '↻ Try Again'}
      </button>
    </div>
  )
}
