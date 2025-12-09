# Deployment Guide for US States Game

## GitHub Pages Deployment

### Prerequisites
- GitHub account
- Git installed on your machine
- Node.js and npm installed

### Steps

1. **Create a GitHub Repository**
   ```bash
   # If you haven't already, initialize git and push to GitHub
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/gameUSA.git
   git push -u origin main
   ```

2. **Install gh-pages package**
   ```bash
   npm install
   ```

3. **Deploy to GitHub Pages**
   ```bash
   npm run deploy
   ```

4. **Enable GitHub Pages**
   - Go to your repository on GitHub
   - Click on "Settings"
   - Scroll down to "Pages" section
   - Under "Source", select "gh-pages" branch
   - Click "Save"
   - Your site will be available at: `https://YOUR_USERNAME.github.io/gameUSA/`

### Updating the Site
After making changes:
```bash
git add .
git commit -m "Your commit message"
git push
npm run deploy
```

## Rate Limiting

The game includes rate limiting:
- **2 attempts per hour** per user (based on localStorage)
- Rate limit is enforced when starting a new game
- Users will see a message if they exceed the limit

## GitHub Leaderboard Sync (Optional)

To enable leaderboard syncing to GitHub:

1. **Create a GitHub Personal Access Token**
   - Go to GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
   - Generate a new token with `gist` scope
   - Copy the token

2. **Set the token in the app** (you'll need to add a UI for this or set it manually)
   ```javascript
   // In browser console or add to your app
   localStorage.setItem('usStatesGame_githubToken', 'YOUR_TOKEN_HERE')
   ```

3. The leaderboard will automatically sync to a GitHub Gist when scores are saved.

## Notes

- The base path is set to `/gameUSA/` for GitHub Pages
- For custom domains, update `vite.config.js` base path
- Rate limiting uses localStorage (per browser/device)
- Leaderboard sync is optional and requires a GitHub token

