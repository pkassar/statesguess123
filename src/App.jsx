import { useState, useEffect, useCallback, useRef } from 'react'
import GameMap from './components/GameMap'
import StateInput from './components/StateInput'
import FoundStatesTable from './components/FoundStatesTable'
import Timer from './components/Timer'
import Leaderboard from './components/Leaderboard'
import Notification from './components/Notification'
import { US_STATES, matchesState } from './data/usStates'
import { saveGameState, loadGameState, clearGameState, saveToLeaderboard } from './utils/localStorage'
import { checkRateLimit, getRateLimitStatus, MAX_ATTEMPTS } from './utils/rateLimiter'
import './App.css'

function App() {
  const [foundStates, setFoundStates] = useState(new Set())
  const [gameStarted, setGameStarted] = useState(false)
  const [gameComplete, setGameComplete] = useState(false)
  const [error, setError] = useState('')
  const [elapsedTime, setElapsedTime] = useState(0)
  const [notification, setNotification] = useState(null)
  const [playerName, setPlayerName] = useState('')
  const [nameSaved, setNameSaved] = useState(false)
  const [lastFoundState, setLastFoundState] = useState(null)
  const [yellowHighlightState, setYellowHighlightState] = useState(null)
  const [clearInput, setClearInput] = useState(false)
  const [gameStartTime, setGameStartTime] = useState(null)
  const [rateLimitStatus, setRateLimitStatus] = useState(null)
  const [rateLimitExceeded, setRateLimitExceeded] = useState(false)
  const timerRef = useRef(null)

  // Check rate limit status on mount
  useEffect(() => {
    const status = getRateLimitStatus()
    setRateLimitStatus(status)
  }, [])

  // Load game state from localStorage on mount
  useEffect(() => {
    const savedState = loadGameState()
    if (savedState) {
      setFoundStates(savedState.foundStates)
      setGameStarted(savedState.gameStarted)
      setGameComplete(savedState.gameComplete)
      const savedTime = savedState.elapsedTime || 0
      setElapsedTime(savedTime)
      // If game was already started, set start time to allow yellow highlighting
      if (savedState.gameStarted) {
        setGameStartTime(Date.now() - (savedTime * 1000) - 5000) // Set to allow highlighting immediately
      }
      // Set timer to saved time after component mounts
      setTimeout(() => {
        if (timerRef.current) {
          timerRef.current.setTime(savedTime)
        }
      }, 100)
    }
  }, [])

  // Save game state whenever it changes, including timer updates
  useEffect(() => {
    if (gameStarted || foundStates.size > 0) {
      // Save timer every second when game is running
      const interval = setInterval(() => {
        if (timerRef.current && (gameStarted && !gameComplete)) {
          const currentTime = timerRef.current.getTime()
          setElapsedTime(currentTime)
          saveGameState(foundStates, gameStarted, gameComplete, currentTime)
        }
      }, 1000)

      // Also save immediately on state changes
      const currentTime = timerRef.current?.getTime() || elapsedTime
      saveGameState(foundStates, gameStarted, gameComplete, currentTime)

      return () => clearInterval(interval)
    }
  }, [foundStates, gameStarted, gameComplete, elapsedTime])

  const handleStateFound = useCallback((stateName) => {
    setFoundStates(prev => {
      const newSet = new Set(prev)
      newSet.add(stateName)
      
      // Track the last found state
      setLastFoundState(stateName)
      
      // Clear name input if not saved yet
      if (!nameSaved) {
        setPlayerName('')
      }
      
      // Trigger input clear
      setClearInput(prev => !prev)
      
      // Check if game is complete
      if (newSet.size === US_STATES.length) {
        setGameComplete(true)
        setNotification({ message: '🎉 All 50 states found!', type: 'success' })
        // Don't save to leaderboard yet - wait for name input
        // Update rate limit status
        const status = getRateLimitStatus()
        setRateLimitStatus(status)
      } else {
        // Show success notification
        setNotification({ message: `✓ ${stateName} found!`, type: 'success' })
      }
      
      return newSet
    })
    setError('') // Clear any error when state is found
  }, [elapsedTime, nameSaved])

  const handleInputChange = useCallback((inputValue) => {
    if (!inputValue.trim()) {
      setError('')
      return
    }

    if (!gameStarted && inputValue.trim()) {
      // Check rate limit before starting game
      const rateLimit = checkRateLimit()
      if (!rateLimit.allowed) {
        setRateLimitExceeded(true)
        setNotification({ 
          message: `Rate limit exceeded. You can play ${MAX_ATTEMPTS} games per hour. Try again in ${rateLimit.minutesUntilReset} minutes.`, 
          type: 'error' 
        })
        return
      }
      
      setRateLimitExceeded(false)
      setRateLimitStatus({ remaining: rateLimit.remaining, resetTime: rateLimit.resetTime })
      setGameStarted(true)
      setGameStartTime(Date.now())
    }

    // No auto-check - only clear errors while typing
    setError('')
  }, [gameStarted])

  const handleInputSubmit = useCallback((inputValue) => {
    if (!inputValue.trim()) {
      return
    }

    // Validate on Enter key press only
    const matchedState = US_STATES.find(state => 
      matchesState(inputValue, state.name)
    )

    if (matchedState) {
      if (!foundStates.has(matchedState.name)) {
        handleStateFound(matchedState.name)
        // Clear input after validation
        setClearInput(prev => !prev)
      } else {
        // State already found - show warning and highlight yellow (only after 3 seconds from game start)
        setNotification({ message: `⚠ ${matchedState.name} already found!`, type: 'warning' })
        const timeSinceStart = gameStartTime ? Date.now() - gameStartTime : 0
        if (timeSinceStart >= 3000) {
          // Only highlight yellow if at least 3 seconds have passed
          setYellowHighlightState(matchedState.name)
          // Clear yellow highlight after 5 seconds
          setTimeout(() => {
            setYellowHighlightState(null)
          }, 5000)
        }
        // Clear input
        setClearInput(prev => !prev)
      }
    } else {
      // Show error when Enter is pressed and input is wrong
      const errorMessage = `"${inputValue.trim()}" does not exist`
      setError(errorMessage)
      setNotification({ message: errorMessage, type: 'error' })
      // Clear input on error too
      setClearInput(prev => !prev)
    }
  }, [foundStates, handleStateFound, gameStartTime])

  const handleErrorClear = useCallback(() => {
    setError('')
  }, [])

  const handleSaveName = async () => {
    if (playerName.trim() || nameSaved) {
      const finalTime = timerRef.current?.getTime() || elapsedTime
      await saveToLeaderboard(finalTime, foundStates.size, playerName.trim() || 'Anonymous')
      setNameSaved(true)
      setNotification({ message: '✓ Score saved to leaderboard!', type: 'success' })
    }
  }

  const resetGame = () => {
    setFoundStates(new Set())
    setGameStarted(false)
    setGameComplete(false)
    setError('')
    setElapsedTime(0)
    setNotification(null)
    setPlayerName('')
    setNameSaved(false)
    setLastFoundState(null)
    setYellowHighlightState(null)
    setGameStartTime(null)
    clearGameState()
    if (timerRef.current) {
      timerRef.current.reset()
    }
  }

  const handleNotificationClose = () => {
    setNotification(null)
  }

  return (
    <div className="app">
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={handleNotificationClose}
        />
      )}
      <div className="app-header">
        <div className="header-top">
          <button onClick={resetGame} className="reset-game-button">
            Reset Game
          </button>
          <h1>US States Game</h1>
          <div></div> {/* Spacer for centering */}
        </div>
        <p className="subtitle">Name all 50 states!</p>
      </div>

      <div className="game-container">
        <div className="game-left">
          <div className="map-container">
            <GameMap 
              foundStates={foundStates} 
              lastFoundState={lastFoundState}
              yellowHighlightState={yellowHighlightState}
            />
          </div>
        </div>

        <div className="game-right">
          <div className="controls-panel">
            <Timer 
              ref={timerRef}
              isRunning={gameStarted && !gameComplete} 
              gameComplete={gameComplete}
              initialTime={elapsedTime}
            />
            
            {rateLimitStatus && (
              <div className="rate-limit-info">
                <span>Attempts remaining: {rateLimitStatus.remaining} / {MAX_ATTEMPTS}</span>
                {rateLimitStatus.minutesUntilReset && (
                  <span className="rate-limit-reset">Resets in {rateLimitStatus.minutesUntilReset} min</span>
                )}
              </div>
            )}
            
            <StateInput 
              onInputChange={handleInputChange}
              onInputSubmit={handleInputSubmit}
              foundStates={foundStates}
              disabled={gameComplete}
              error={error}
              onErrorClear={handleErrorClear}
              shouldClear={clearInput}
            />

            {gameComplete && (
              <div className="completion-message">
                <h2>🎉 Congratulations! 🎉</h2>
                <p>You've found all 50 states!</p>
                {!nameSaved ? (
                  <div className="name-input-section">
                    <label htmlFor="player-name" className="name-label">
                      Enter your name for the leaderboard:
                    </label>
                    <div className="name-input-wrapper">
                      <input
                        id="player-name"
                        type="text"
                        value={playerName}
                        onChange={(e) => setPlayerName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleSaveName()
                          }
                        }}
                        placeholder="Your name..."
                        className="name-input"
                        autoFocus
                        maxLength={20}
                      />
                      <button onClick={handleSaveName} className="save-name-button">
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="name-saved-message">✓ Score saved as: {playerName || 'Anonymous'}</p>
                )}
                <button onClick={resetGame} className="reset-button">
                  Play Again
                </button>
              </div>
            )}

            <FoundStatesTable foundStates={foundStates} />
            
            <Leaderboard />
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
