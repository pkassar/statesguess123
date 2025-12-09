import { useEffect, useState, useRef } from 'react'
import { US_STATES } from '../data/usStates'
import './FoundStatesTable.css'

function FoundStatesTable({ foundStates }) {
  const [newlyAdded, setNewlyAdded] = useState(new Set())
  const prevStatesRef = useRef(new Set())

  // All states sorted alphabetically (fixed list of 50)
  const allStatesSorted = [...US_STATES].sort((a, b) => a.name.localeCompare(b.name))

  // Track newly added states for animation
  useEffect(() => {
    const currentStatesSet = new Set(foundStates)
    const newStates = Array.from(currentStatesSet).filter(
      state => !prevStatesRef.current.has(state)
    )
    
    if (newStates.length > 0) {
      setNewlyAdded(new Set(newStates))
      
      // Clear the animation class after animation completes
      const timer = setTimeout(() => {
        setNewlyAdded(new Set())
      }, 600)
      
      prevStatesRef.current = new Set(foundStates)
      
      return () => clearTimeout(timer)
    } else {
      prevStatesRef.current = new Set(foundStates)
    }
  }, [foundStates])

  const progress = foundStates.size
  const total = US_STATES.length
  const rows = Math.ceil(allStatesSorted.length / 3) // 50 states / 3 columns = 17 rows

  return (
    <div className="found-states-container">
      <div className="progress-header">
        <h3>Found States ({progress} / {total})</h3>
      </div>
      
      <div className="states-table-wrapper">
        <table className="states-table">
          <tbody>
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <tr key={rowIndex}>
                {[0, 1, 2].map(colIndex => {
                  const stateIndex = rowIndex * 3 + colIndex
                  const state = allStatesSorted[stateIndex]
                  const isFound = state && foundStates.has(state.name)
                  const isNew = state && newlyAdded.has(state.name)
                  
                  return (
                    <td 
                      key={colIndex} 
                      className={`state-cell ${isFound ? 'state-cell-found' : 'state-cell-empty'} ${isNew ? 'state-cell-new' : ''}`}
                    >
                      {isFound ? state.name : ''}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default FoundStatesTable

