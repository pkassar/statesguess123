import { useState, useEffect, useImperativeHandle, forwardRef } from 'react'
import './Timer.css'

const Timer = forwardRef(({ isRunning, gameComplete, initialTime = 0 }, ref) => {
  const [seconds, setSeconds] = useState(initialTime)

  // Update timer when initialTime changes (e.g., on page load from localStorage)
  useEffect(() => {
    setSeconds(initialTime)
  }, [initialTime])

  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      setSeconds(prev => prev + 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [isRunning])

  useEffect(() => {
    if (gameComplete) {
      // Timer stops automatically when gameComplete is true
    }
  }, [gameComplete])

  useImperativeHandle(ref, () => ({
    getTime: () => seconds,
    reset: () => setSeconds(0),
    setTime: (time) => setSeconds(time)
  }))

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="timer">
      <div className="timer-label">Time</div>
      <div className="timer-value">{formatTime(seconds)}</div>
    </div>
  )
})

Timer.displayName = 'Timer'

export default Timer

