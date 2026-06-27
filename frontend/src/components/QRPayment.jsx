import { useEffect, useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { getStatus } from '../api/orders'

const POLL_MS = 3000

function useCountdown(expiresAtMs) {
  const [remaining, setRemaining] = useState(Math.max(0, expiresAtMs - Date.now()))

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining(Math.max(0, expiresAtMs - Date.now()))
    }, 1000)
    return () => clearInterval(interval)
  }, [expiresAtMs])

  const totalSecs = Math.floor(remaining / 1000)
  const mins = String(Math.floor(totalSecs / 60)).padStart(2, '0')
  const secs = String(totalSecs % 60).padStart(2, '0')
  return { label: `${mins}:${secs}`, isExpired: remaining === 0, isWarning: totalSecs <= 60 }
}

export default function QRPayment({ order, onStatusChange }) {
  const [status, setStatus] = useState(order.status) // PENDING | PAID | EXPIRED
  const pollRef = useRef(null)
  const { label, isExpired, isWarning } = useCountdown(order.expiresAtTimestamp)

  useEffect(() => {
    if (status !== 'PENDING') return

    pollRef.current = setInterval(async () => {
      try {
        const data = await getStatus(order.md5Hash)
        if (data.status !== 'PENDING') {
          setStatus(data.status)
          onStatusChange(data.status)
          clearInterval(pollRef.current)
        }
      } catch {
        // silently retry
      }
    }, POLL_MS)

    return () => clearInterval(pollRef.current)
  }, [status, order.md5Hash, onStatusChange])

  // If countdown hits 0 and still PENDING, mark expired
  useEffect(() => {
    if (isExpired && status === 'PENDING') {
      setStatus('EXPIRED')
      onStatusChange('EXPIRED')
      clearInterval(pollRef.current)
    }
  }, [isExpired, status, onStatusChange])

  const displayStatus = status === 'PENDING' ? 'PENDING' : status

  return (
    <div className="card qr-wrapper">
      {/* Order meta */}
      <div className="order-meta">
        <div>
          <div className="order-meta-label">Order #{ order.orderId }</div>
          <div className="order-meta-value">
            {order.currency === 'KHR'
              ? Number(order.amount).toLocaleString('km-KH')
              : Number(order.amount).toFixed(2)
            }
          </div>
        </div>
        <span className="order-meta-currency">{order.currency}</span>
      </div>

      {/* Status + countdown */}
      <div className="status-row">
        <span className={`status-badge ${displayStatus.toLowerCase()}`}>
          <span className="status-dot" />
          {displayStatus}
        </span>
        {status === 'PENDING' && (
          <span className={`countdown ${isWarning ? 'warning' : ''}`}>
            ⏱ {label}
          </span>
        )}
      </div>

      {/* QR Code */}
      <div className="qr-frame">
        <div className="qr-frame-inner">
          <span className="qr-bakong-label">Bakong KHQR</span>
          <QRCodeSVG
            id="khqr-code"
            value={order.khqrString}
            size={220}
            bgColor="#ffffff"
            fgColor="#1a1a2e"
            level="M"
            includeMargin={false}
          />
          <span className="qr-bakong-label">Scan with Bakong App</span>
        </div>
      </div>

      {/* Hint */}
      <div className="scan-hint">
        <span className="scan-hint-icon">📱</span>
        <span>
          Open the <strong>Bakong</strong> app → Scan QR → Confirm payment.
          QR expires in <strong>{label}</strong>.
        </span>
      </div>

      <button
        id="btn-cancel"
        className="btn-secondary"
        onClick={() => onStatusChange('CANCELLED')}
      >
        Cancel Order
      </button>
    </div>
  )
}
