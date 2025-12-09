# Leaderboard GitHub Sync Setup

To sync your local leaderboard scores to GitHub (so they're saved online and visible to others):

## Step 1: Create a GitHub Personal Access Token

1. Go to: https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Give it a name like "US States Game Leaderboard"
4. Select the `gist` scope (check the box)
5. Click "Generate token"
6. **Copy the token** (you won't see it again!)

## Step 2: Set the Token in Your Browser

Open your browser's developer console (F12 or right-click → Inspect → Console) and run:

```javascript
localStorage.setItem('usStatesGame_githubToken', 'YOUR_TOKEN_HERE')
```

Replace `YOUR_TOKEN_HERE` with the token you copied.

## Step 3: Sync Your Scores

1. Go to the game
2. Scroll down to the Leaderboard section
3. Click the "Sync to GitHub" button
4. This will create a GitHub Gist and upload your scores
5. The Gist ID will be saved automatically

## Step 4: Share the Gist ID (Optional)

If you want others to see the shared leaderboard, you can share the Gist ID. After first sync, you can get it with:

```javascript
localStorage.getItem('usStatesGame_sharedGistId')
```

Or set a specific Gist ID if you want to use an existing one:

```javascript
localStorage.setItem('usStatesGame_sharedGistId', 'YOUR_GIST_ID')
```

## How It Works

- **Reading**: Anyone can read the leaderboard from the shared Gist (no token needed)
- **Writing**: Only users with a GitHub token can write/update the leaderboard
- **Merging**: Local scores are automatically merged with online scores
- **Privacy**: Your token is stored only in your browser's localStorage

