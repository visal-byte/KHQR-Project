import { useState, useCallback } from 'react'
import './index.css'
import OrderForm from './components/OrderForm'
import QRPayment from './components/QRPayment'
import PaymentResult from './components/PaymentResult'

// Flow states: FORM → PAYMENT → RESULT
const SCREENS = { FORM: 'FORM', PAYMENT: 'PAYMENT', RESULT: 'RESULT' }

export default function App() {
  const [screen, setScreen] = useState(SCREENS.FORM)
  const [order, setOrder] = useState(null)
  const [finalStatus, setFinalStatus] = useState(null)

  function handleOrderCreated(orderData) {
    setOrder(orderData)
    setScreen(SCREENS.PAYMENT)
  }

  const handleStatusChange = useCallback((status) => {
    if (status === 'PAID' || status === 'EXPIRED') {
      setFinalStatus(status)
      setScreen(SCREENS.RESULT)
    } else if (status === 'CANCELLED') {
      reset()
    }
  }, [])

  function reset() {
    setScreen(SCREENS.FORM)
    setOrder(null)
    setFinalStatus(null)
  }

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="header">
        <div className="header-logo">🏦</div>
        <div>
          <div className="header-title">KHQR POS</div>
          <div className="header-sub">Bakong Payment Terminal</div>
        </div>
      </header>

      {/* Screen router */}
      {screen === SCREENS.FORM && (
        <OrderForm onOrderCreated={handleOrderCreated} />
      )}

      {screen === SCREENS.PAYMENT && order && (
        <QRPayment
          order={order}
          onStatusChange={handleStatusChange}
        />
      )}

      {screen === SCREENS.RESULT && (
        <PaymentResult
          status={finalStatus}
          order={order}
          onReset={reset}
        />
      )}
    </div>
  )
}
