// Shared leaderboard using GitHub Gist
// Uses a fixed Gist ID that everyone can read from
// Only requires token for writing (owner can set token)

const SHARED_GIST_ID_KEY = 'usStatesGame_sharedGistId'
const GITHUB_TOKEN_KEY = 'usStatesGame_githubToken'

// Default shared Gist ID - will be created on first sync
// You can set this to your own Gist ID after creating one
// To set a shared Gist ID for everyone, update this value or set it via localStorage
let SHARED_GIST_ID = null

// You can set a default shared Gist ID here for all users
// Leave as null to create a new one on first sync
const DEFAULT_SHARED_GIST_ID = null

// Load shared Gist ID from localStorage or use default
export const getSharedGistId = () => {
  try {
    const stored = localStorage.getItem(SHARED_GIST_ID_KEY)
    if (stored) {
      SHARED_GIST_ID = stored
      return stored
    }
    // Use default if set
    if (DEFAULT_SHARED_GIST_ID) {
      SHARED_GIST_ID = DEFAULT_SHARED_GIST_ID
      return DEFAULT_SHARED_GIST_ID
    }
  } catch (error) {
    console.error('Error getting shared Gist ID:', error)
  }
  return SHARED_GIST_ID
}

export const setSharedGistId = (gistId) => {
  try {
    localStorage.setItem(SHARED_GIST_ID_KEY, gistId)
    SHARED_GIST_ID = gistId
  } catch (error) {
    console.error('Error setting shared Gist ID:', error)
  }
}

export const getGitHubToken = () => {
  try {
    return localStorage.getItem(GITHUB_TOKEN_KEY)
  } catch (error) {
    console.error('Error getting GitHub token:', error)
    return null
  }
}

export const setGitHubToken = (token) => {
  try {
    localStorage.setItem(GITHUB_TOKEN_KEY, token)
  } catch (error) {
    console.error('Error saving GitHub token:', error)
  }
}

// Load leaderboard from shared GitHub Gist (public, no auth needed)
export const loadSharedLeaderboard = async () => {
  const gistId = getSharedGistId()
  if (!gistId) {
    return []
  }

  try {
    const url = `https://api.github.com/gists/${gistId}`
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/vnd.github.v3+json'
      }
    })

    if (!response.ok) {
      throw new Error('Failed to load leaderboard from GitHub')
    }

    const data = await response.json()
    const leaderboardFile = data.files['leaderboard.json']
    
    if (!leaderboardFile) {
      return []
    }

    const leaderboardData = JSON.parse(leaderboardFile.content)
    return leaderboardData.leaderboard || []
  } catch (error) {
    console.error('Error loading shared leaderboard:', error)
    return []
  }
}

// Save leaderboard to shared GitHub Gist (requires token)
export const saveSharedLeaderboard = async (leaderboard) => {
  const token = getGitHubToken()
  if (!token) {
    return { success: false, message: 'GitHub token required to save leaderboard' }
  }

  const gistId = getSharedGistId()
  if (!gistId) {
    // Create new Gist if none exists
    return await createSharedGist(leaderboard, token)
  }

  try {
    const leaderboardData = {
      leaderboard: leaderboard,
      lastUpdated: Date.now()
    }

    const response = await fetch(`https://api.github.com/gists/${gistId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `token ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        description: 'US States Game - Shared Leaderboard',
        files: {
          'leaderboard.json': {
            content: JSON.stringify(leaderboardData, null, 2)
          }
        }
      })
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Failed to save to GitHub')
    }

    const data = await response.json()
    return { success: true, gistId: data.id, url: data.html_url }
  } catch (error) {
    console.error('Error saving shared leaderboard:', error)
    return { success: false, message: error.message }
  }
}

// Create a new shared Gist
const createSharedGist = async (leaderboard, token) => {
  try {
    const leaderboardData = {
      leaderboard: leaderboard,
      lastUpdated: Date.now()
    }

    const response = await fetch('https://api.github.com/gists', {
      method: 'POST',
      headers: {
        'Authorization': `token ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        description: 'US States Game - Shared Leaderboard',
        public: true,
        files: {
          'leaderboard.json': {
            content: JSON.stringify(leaderboardData, null, 2)
          }
        }
      })
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Failed to create Gist')
    }

    const data = await response.json()
    setSharedGistId(data.id)
    return { success: true, gistId: data.id, url: data.html_url }
  } catch (error) {
    console.error('Error creating shared Gist:', error)
    return { success: false, message: error.message }
  }
}

// Merge local and remote leaderboards
export const mergeLeaderboards = (local, remote) => {
  // Combine both arrays
  const combined = [...local, ...remote]
  
  // Remove duplicates (same time and name)
  const unique = combined.filter((entry, index, self) => 
    index === self.findIndex(e => 
      e.time === entry.time && 
      e.name === entry.name && 
      Math.abs(e.date - entry.date) < 1000 // Same date (within 1 second)
    )
  )
  
  // Sort by time (fastest first)
  unique.sort((a, b) => {
    if (a.foundStates !== b.foundStates) {
      return b.foundStates - a.foundStates // More states first
    }
    return a.time - b.time // Faster time first
  })
  
  // Keep top 50 (more than 10 to allow for merging)
  return unique.slice(0, 50)
}

