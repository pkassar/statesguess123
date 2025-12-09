import { useState, useEffect, useCallback } from 'react'
import './StateInput.css'

function StateInput({ onInputChange, onInputSubmit, foundStates, disabled, error, onErrorClear, shouldClear }) {
  const [inputValue, setInputValue] = useState('')
  const [lastFoundCount, setLastFoundCount] = useState(0)

  // Clear input when a new state is found
  useEffect(() => {
    if (foundStates.size > lastFoundCount) {
      setInputValue('')
      setLastFoundCount(foundStates.size)
    }
  }, [foundStates.size, lastFoundCount])

  // Clear input when shouldClear prop changes
  useEffect(() => {
    if (shouldClear) {
      setInputValue('')
    }
  }, [shouldClear])

  // Clear error when user starts typing
  useEffect(() => {
    if (error && inputValue) {
      onErrorClear()
    }
  }, [inputValue, error, onErrorClear])

  const handleChange = (e) => {
    const value = e.target.value
    setInputValue(value)
    onInputChange(value)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      // Validate on Enter key press
      if (onInputSubmit) {
        onInputSubmit(inputValue)
      }
      setInputValue('')
    }
  }

  return (
    <div className="state-input-container">
      <label htmlFor="state-input" className="input-label">
        Enter State Name
      </label>
      <input
        id="state-input"
        type="text"
        value={inputValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Type a state name..."
        className="state-input"
        disabled={disabled}
        autoComplete="off"
      />
    </div>
  )
}

export default StateInput

