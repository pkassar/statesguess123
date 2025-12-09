// GitHub Leaderboard sync using GitHub Gists API
// This allows storing leaderboard data on GitHub without requiring a backend

const GIST_ID_KEY = 'usStatesGame_gistId'
const GITHUB_TOKEN_KEY = 'usStatesGame_githubToken'

// For public leaderboard, we'll use a GitHub Gist
// Users need to set their GitHub token (optional - falls back to localStorage if not set)
export const setGitHubToken = (token) => {
  try {
    localStorage.setItem(GITHUB_TOKEN_KEY, token)
  } catch (error) {
    console.error('Error saving GitHub token:', error)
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

// Save leaderboard to GitHub Gist
export const saveLeaderboardToGitHub = async (leaderboard) => {
  const token = getGitHubToken()
  if (!token) {
    console.warn('No GitHub token set. Leaderboard will only be stored locally.')
    return { success: false, message: 'GitHub token not configured' }
  }

  try {
    const gistId = localStorage.getItem(GIST_ID_KEY)
    const leaderboardData = {
      leaderboard: leaderboard,
      lastUpdated: Date.now()
    }

    const url = gistId 
      ? `https://api.github.com/gists/${gistId}`
      : 'https://api.github.com/gists'

    const body = {
      description: 'US States Game Leaderboard',
      public: true,
      files: {
        'leaderboard.json': {
          content: JSON.stringify(leaderboardData, null, 2)
        }
      }
    }

    if (gistId) {
      // Update existing gist
      body.files['leaderboard.json'].filename = 'leaderboard.json'
    }

    const response = await fetch(url, {
      method: gistId ? 'PATCH' : 'POST',
      headers: {
        'Authorization': `token ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Failed to save to GitHub')
    }

    const data = await response.json()
    if (!gistId) {
      localStorage.setItem(GIST_ID_KEY, data.id)
    }

    return { success: true, gistId: data.id, url: data.html_url }
  } catch (error) {
    console.error('Error saving leaderboard to GitHub:', error)
    return { success: false, message: error.message }
  }
}

// Load leaderboard from GitHub Gist
export const loadLeaderboardFromGitHub = async (gistId) => {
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
    console.error('Error loading leaderboard from GitHub:', error)
    return []
  }
}

