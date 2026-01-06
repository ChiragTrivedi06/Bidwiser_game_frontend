# Bidwiser Frontend - Quick Start Guide

## 🚀 Getting Started in 5 Minutes

### Step 1: Install Dependencies
```bash
cd bidwiser-frontend
npm install
```

### Step 2: Configure Backend URL

**Option A: Use Environment Variables (Recommended)**

Copy the example env file:
```bash
cp .env.example .env
```

Edit `.env` and update the WebSocket URL:
```env
VITE_WS_URL=ws://localhost:8000/ws/game/bidwiser/
```

**Option B: Direct Configuration**

Edit `src/components/BidwiserGame.jsx` line 13:
```javascript
const WS_URL = 'ws://YOUR_BACKEND_URL:8000/ws/game/bidwiser/';
```

### Step 3: Start Development Server
```bash
npm run dev
```

The app will open at `http://localhost:5173`

### Step 4: Set User Credentials (Temporary)

Open browser console and run:
```javascript
localStorage.setItem('auth_token', 'your-token-here');
localStorage.setItem('user_id', 'user-123');
```

> **Note**: In production, these should come from your authentication system.

### Step 5: Join a Match

1. Make sure your backend server is running
2. Create a match via your backend API
3. Copy the match ID
4. Enter the match ID in the frontend
5. Click "Join Match"

## 🎮 Testing the Game

### Test with Two Players

**Option 1: Two Browser Windows**
1. Open two browser windows
2. Set different user IDs in each:
   ```javascript
   // Window 1
   localStorage.setItem('user_id', 'player1');
   
   // Window 2
   localStorage.setItem('user_id', 'player2');
   ```
3. Create a match and join from both windows

**Option 2: Play Against Bot**
1. Create a match via API
2. Join the match
3. Wait 10 seconds - bot will auto-join
4. Game starts automatically

### Test Match Creation (via API)

```bash
curl -X POST http://localhost:8000/api/bidwiser/matches/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "player_count": 2
  }'
```

Response will include `match_id` - use this to join.

## 🔧 Common Issues & Solutions

### Issue: WebSocket Connection Failed

**Solution:**
1. Check if backend is running: `python manage.py runserver`
2. Verify WebSocket URL in `.env`
3. Check browser console for CORS errors
4. Ensure Django Channels is configured correctly

### Issue: "Player not found" Error

**Solution:**
1. Make sure `user_id` is set in localStorage
2. Verify the user exists in your backend
3. Check that you're using the correct match ID

### Issue: Game State Not Updating

**Solution:**
1. Open browser DevTools → Network → WS
2. Check if WebSocket messages are being received
3. Verify message format matches backend
4. Check browser console for errors

### Issue: Cards Not Displaying

**Solution:**
1. Clear browser cache (Ctrl+Shift+R)
2. Check if game state is loaded in React DevTools
3. Verify player data exists in state
4. Check CSS is loading correctly

## 📱 Mobile Testing

### Test on Mobile Device

**Option 1: Same Network**
1. Find your computer's IP address:
   ```bash
   # Linux/Mac
   ifconfig | grep inet
   
   # Windows
   ipconfig
   ```
2. Update Vite config to allow network access:
   ```javascript
   // vite.config.js
   export default {
     server: {
       host: '0.0.0.0'
     }
   }
   ```
3. Access from mobile: `http://YOUR_IP:5173`

**Option 2: ngrok**
```bash
npm install -g ngrok
ngrok http 5173
```
Use the ngrok URL on your mobile device.

## 🎨 Customization

### Change Colors

Edit `src/index.css` and modify CSS variables:
```css
:root {
  --primary-color: #6366f1;  /* Change to your color */
  --secondary-color: #ec4899;
  --accent-color: #10b981;
}
```

### Change Game Title

Edit `src/components/BidwiserGame.jsx` line 287:
```javascript
<h1 className="game-title text-gradient">Your Game Name</h1>
```

### Add Your Logo

1. Add logo to `public/logo.png`
2. Update `index.html`:
   ```html
   <link rel="icon" type="image/png" href="/logo.png" />
   ```

## 📊 Monitoring & Debugging

### Enable Debug Logs

The app already logs WebSocket messages. To see them:
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for messages starting with "WebSocket"

### View Game State

Install React DevTools extension, then:
1. Open DevTools → Components
2. Find `BidwiserGame` component
3. Inspect state and props

### Monitor WebSocket

1. Open DevTools → Network tab
2. Filter by "WS" (WebSocket)
3. Click on the connection
4. View Messages tab to see all traffic

## 🚢 Production Deployment

### Build for Production
```bash
npm run build
```

Output will be in `dist/` folder.

### Deploy to Netlify
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
```

### Deploy to Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### Environment Variables for Production

Set these in your hosting platform:
```env
VITE_WS_URL=wss://your-production-backend.com/ws/game/bidwiser/
VITE_API_URL=https://your-production-backend.com/api
VITE_DEV_MODE=false
```

## 📝 Development Workflow

### Recommended VS Code Extensions
- ESLint
- Prettier
- ES7+ React/Redux/React-Native snippets
- Auto Rename Tag
- Tailwind CSS IntelliSense (if using Tailwind)

### Code Formatting
```bash
# Install Prettier
npm install -D prettier

# Format all files
npx prettier --write "src/**/*.{js,jsx,css}"
```

### Git Workflow
```bash
# Create feature branch
git checkout -b feature/your-feature

# Make changes and commit
git add .
git commit -m "Add: your feature description"

# Push to remote
git push origin feature/your-feature
```

## 🎯 Next Steps

1. **Integrate with Your Auth System**
   - Replace localStorage with your auth provider
   - Add login/logout functionality
   - Handle token refresh

2. **Add More Features**
   - Player profiles
   - Match history
   - Leaderboards
   - Sound effects

3. **Optimize Performance**
   - Code splitting
   - Lazy loading
   - Image optimization
   - Bundle size reduction

4. **Add Tests**
   - Unit tests with Vitest
   - Integration tests
   - E2E tests with Playwright

## 📚 Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- [Backend API Documentation](../document/)

## 💡 Tips

- Use React DevTools to inspect component state
- Check Network tab for WebSocket messages
- Test with different screen sizes
- Clear localStorage if you encounter auth issues
- Refresh the page if game state seems stuck

## 🆘 Need Help?

1. Check the main README.md
2. Review backend WebSocket documentation
3. Check browser console for errors
4. Verify backend is running and accessible
5. Contact the development team

---

**Happy Gaming! 🎮**
