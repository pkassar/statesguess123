import { useState, useEffect } from 'react'
import { getLeaderboard, loadMergedLeaderboard, syncLeaderboardToGitHub, formatTime, formatDate } from '../utils/localStorage'
import { getGitHubToken, setSharedGistId, getSharedGistId } from '../utils/sharedLeaderboard'
import './Leaderboard.css'

function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState(getLeaderboard())
  const [isLoading, setIsLoading] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncMessage, setSyncMessage] = useState(null)

  // Load merged leaderboard on mount
  useEffect(() => {
    const loadLeaderboard = async () => {
      setIsLoading(true)
      try {
        const merged = await loadMergedLeaderboard()
        setLeaderboard(merged)
      } catch (error) {
        console.error('Error loading leaderboard:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadLeaderboard()
  }, [])

  const handleSync = async () => {
    const token = getGitHubToken()
    if (!token) {
      setSyncMessage('GitHub token required. Set it in browser console: localStorage.setItem("usStatesGame_githubToken", "YOUR_TOKEN")')
      return
    }

    setIsSyncing(true)
    setSyncMessage(null)
    
    try {
      const result = await syncLeaderboardToGitHub()
      if (result.success) {
        setSyncMessage('✓ Leaderboard synced to GitHub!')
        // Reload leaderboard
        const merged = await loadMergedLeaderboard()
        setLeaderboard(merged)
      } else {
        setSyncMessage(`Error: ${result.message}`)
      }
    } catch (error) {
      setSyncMessage(`Error: ${error.message}`)
    } finally {
      setIsSyncing(false)
      setTimeout(() => setSyncMessage(null), 5000)
    }
  }

  if (isLoading) {
    return (
      <div className="leaderboard">
        <h3>Leaderboard</h3>
        <div className="leaderboard-empty">Loading...</div>
      </div>
    )
  }

  if (leaderboard.length === 0) {
    return (
      <div className="leaderboard">
        <h3>Leaderboard</h3>
        <div className="leaderboard-empty">No scores yet. Complete a game to see your time here!</div>
        <button onClick={handleSync} className="sync-button" disabled={isSyncing}>
          {isSyncing ? 'Syncing...' : 'Sync to GitHub'}
        </button>
        {syncMessage && <div className="sync-message">{syncMessage}</div>}
      </div>
    )
  }

  return (
    <div className="leaderboard">
      <div className="leaderboard-header">
        <h3>Leaderboard</h3>
        <button onClick={handleSync} className="sync-button" disabled={isSyncing}>
          {isSyncing ? 'Syncing...' : 'Sync to GitHub'}
        </button>
      </div>
      {syncMessage && <div className={`sync-message ${syncMessage.includes('✓') ? 'success' : 'error'}`}>{syncMessage}</div>}
      <table className="leaderboard-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Name</th>
            <th>Time</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {leaderboard.map((entry, index) => (
            <tr key={index}>
              <td className="rank">#{index + 1}</td>
              <td className="name">{entry.name || 'Anonymous'}</td>
              <td className="time">{formatTime(entry.time)}</td>
              <td className="date">{formatDate(entry.date)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Leaderboard

