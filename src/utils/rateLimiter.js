// Rate limiting utility - 2 attempts per hour per user

const RATE_LIMIT_KEY = 'usStatesGame_rateLimit'
export const MAX_ATTEMPTS = 2
const TIME_WINDOW = 60 * 60 * 1000 // 1 hour in milliseconds

export const checkRateLimit = () => {
  try {
    const stored = localStorage.getItem(RATE_LIMIT_KEY)
    if (!stored) {
      // First attempt - initialize
      const attempts = [Date.now()]
      localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(attempts))
      return { allowed: true, remaining: MAX_ATTEMPTS - 1, resetTime: Date.now() + TIME_WINDOW }
    }

    const attempts = JSON.parse(stored)
    const now = Date.now()
    
    // Filter out attempts older than 1 hour
    const recentAttempts = attempts.filter(timestamp => now - timestamp < TIME_WINDOW)
    
    if (recentAttempts.length >= MAX_ATTEMPTS) {
      // Rate limit exceeded
      const oldestAttempt = recentAttempts[0]
      const resetTime = oldestAttempt + TIME_WINDOW
      const minutesUntilReset = Math.ceil((resetTime - now) / (60 * 1000))
      
      return { 
        allowed: false, 
        remaining: 0, 
        resetTime: resetTime,
        minutesUntilReset: minutesUntilReset
      }
    }
    
    // Update stored attempts
    recentAttempts.push(now)
    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(recentAttempts))
    
    return { 
      allowed: true, 
      remaining: MAX_ATTEMPTS - recentAttempts.length,
      resetTime: recentAttempts[0] + TIME_WINDOW
    }
  } catch (error) {
    console.error('Error checking rate limit:', error)
    // On error, allow the attempt (fail open)
    return { allowed: true, remaining: MAX_ATTEMPTS - 1, resetTime: Date.now() + TIME_WINDOW }
  }
}

export const getRateLimitStatus = () => {
  try {
    const stored = localStorage.getItem(RATE_LIMIT_KEY)
    if (!stored) {
      return { remaining: MAX_ATTEMPTS, resetTime: null }
    }

    const attempts = JSON.parse(stored)
    const now = Date.now()
    const recentAttempts = attempts.filter(timestamp => now - timestamp < TIME_WINDOW)
    
    if (recentAttempts.length === 0) {
      return { remaining: MAX_ATTEMPTS, resetTime: null }
    }
    
    const resetTime = recentAttempts[0] + TIME_WINDOW
    const remaining = Math.max(0, MAX_ATTEMPTS - recentAttempts.length)
    
    return { 
      remaining: remaining,
      resetTime: resetTime,
      minutesUntilReset: remaining === 0 ? Math.ceil((resetTime - now) / (60 * 1000)) : null
    }
  } catch (error) {
    console.error('Error getting rate limit status:', error)
    return { remaining: MAX_ATTEMPTS, resetTime: null }
  }
}

