import { useEffect, useState } from 'react'
import './Notification.css'

function Notification({ message, type, onClose }) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(() => {
        if (onClose) onClose()
      }, 300) // Wait for fade out animation
    }, 2000) // Show for 2 seconds

    return () => clearTimeout(timer)
  }, [onClose])

  if (!isVisible) return null

  return (
    <div className={`notification notification-${type} ${isVisible ? 'show' : 'hide'}`}>
      {type === 'success' && <span className="notification-icon">✓</span>}
      {type === 'error' && <span className="notification-icon">✗</span>}
      {type === 'warning' && <span className="notification-icon">⚠</span>}
      <span className="notification-message">{message}</span>
    </div>
  )
}

export default Notification

