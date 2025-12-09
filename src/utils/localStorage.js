// LocalStorage utilities for game persistence and leaderboard

import { loadSharedLeaderboard, saveSharedLeaderboard, mergeLeaderboards } from './sharedLeaderboard'

const GAME_STATE_KEY = 'usStatesGame_state'
const LEADERBOARD_KEY = 'usStatesGame_leaderboard'

export const saveGameState = (foundStates, gameStarted, gameComplete, elapsedTime) => {
  try {
    const state = {
      foundStates: Array.from(foundStates),
      gameStarted,
      gameComplete,
      elapsedTime,
      timestamp: Date.now()
    }
    localStorage.setItem(GAME_STATE_KEY, JSON.stringify(state))
  } catch (error) {
    console.error('Error saving game state:', error)
  }
}

export const loadGameState = () => {
  try {
    const saved = localStorage.getItem(GAME_STATE_KEY)
    if (saved) {
      const state = JSON.parse(saved)
      return {
        foundStates: new Set(state.foundStates || []),
        gameStarted: state.gameStarted || false,
        gameComplete: state.gameComplete || false,
        elapsedTime: state.elapsedTime || 0,
        timestamp: state.timestamp || Date.now()
      }
    }
  } catch (error) {
    console.error('Error loading game state:', error)
  }
  return null
}

export const clearGameState = () => {
  try {
    localStorage.removeItem(GAME_STATE_KEY)
  } catch (error) {
    console.error('Error clearing game state:', error)
  }
}

export const saveToLeaderboard = async (timeInSeconds, foundStatesCount, playerName = 'Anonymous') => {
  try {
    const leaderboard = getLeaderboard()
    const newEntry = {
      time: timeInSeconds,
      foundStates: foundStatesCount,
      date: Date.now(),
      name: playerName.trim() || 'Anonymous'
    }
    
    leaderboard.push(newEntry)
    // Sort by time (fastest first), then by number of states found
    leaderboard.sort((a, b) => {
      if (a.foundStates !== b.foundStates) {
        return b.foundStates - a.foundStates // More states first
      }
      return a.time - b.time // Faster time first
    })
    
    // Keep top 10
    const top10 = leaderboard.slice(0, 10)
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(top10))
    
    // Try to sync with GitHub (non-blocking)
    try {
      syncLeaderboardToGitHub().catch(err => {
        console.warn('Failed to sync leaderboard to GitHub:', err)
      })
    } catch (err) {
      // GitHub sync is optional
    }
  } catch (error) {
    console.error('Error saving to leaderboard:', error)
  }
}

export const getLeaderboard = () => {
  try {
    const saved = localStorage.getItem(LEADERBOARD_KEY)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (error) {
    console.error('Error loading leaderboard:', error)
  }
  return []
}

// Load and merge leaderboard from GitHub
export const loadMergedLeaderboard = async () => {
  try {
    const local = getLeaderboard()
    const remote = await loadSharedLeaderboard()
    const merged = mergeLeaderboards(local, remote)
    
    // Save merged leaderboard back to localStorage
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(merged.slice(0, 10)))
    
    return merged.slice(0, 10) // Return top 10
  } catch (error) {
    console.error('Error loading merged leaderboard:', error)
    return getLeaderboard()
  }
}

// Sync local leaderboard to GitHub
export const syncLeaderboardToGitHub = async () => {
  try {
    const local = getLeaderboard()
    const remote = await loadSharedLeaderboard()
    const merged = mergeLeaderboards(local, remote)
    
    // Save merged to GitHub
    const result = await saveSharedLeaderboard(merged.slice(0, 50))
    
    if (result.success) {
      // Update local storage with merged data
      localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(merged.slice(0, 10)))
    }
    
    return result
  } catch (error) {
    console.error('Error syncing leaderboard:', error)
    return { success: false, message: error.message }
  }
}

export const formatTime = (totalSeconds) => {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

export const formatDate = (timestamp) => {
  return new Date(timestamp).toLocaleDateString()
}

