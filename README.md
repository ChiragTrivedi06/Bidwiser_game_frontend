# Bidwiser Frontend

A modern, real-time card bidding game built with React and WebSockets.

## 🎮 About Bidwiser

Bidwiser is a strategic card game where two players compete to win prize cards by bidding with their own cards. The player who bids the higher card wins the prize. The game features:

- **13 Rounds**: Each player has cards numbered 1-13
- **Strategic Bidding**: Choose wisely - each card can only be used once
- **Tie System**: When both players bid the same card, the prize goes into a pot
- **Pot Accumulation**: Win the next round to claim all accumulated pot cards
- **Real-time Gameplay**: Instant updates via WebSocket connection
- **Bot Support**: Play against AI opponents with advanced strategies

## 🚀 Features

### Game Features
- ✅ Real-time multiplayer via WebSocket
- ✅ Two-step bid confirmation (select + confirm)
- ✅ Simultaneous bid reveal
- ✅ Tie breaker system with pot accumulation
- ✅ Auto-reconnection on disconnect
- ✅ Bot opponents with intelligent AI
- ✅ Score tracking and final results
- ✅ Play again functionality

### UI Features
- 🎨 Modern, vibrant design with glassmorphism
- 🌈 Smooth animations and transitions
- 📱 Fully responsive (mobile, tablet, desktop)
- 🎉 Confetti celebration for winners
- 💫 Real-time status indicators
- 🔔 Toast notifications for game events

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Running Bidwiser backend server

## 🛠️ Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure WebSocket URL:**
   
   Edit `src/components/BidwiserGame.jsx` and update the WebSocket URL:
   ```javascript
   const WS_URL = 'ws://your-backend-url:8000/ws/game/bidwiser/';
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   ```
   http://localhost:5173
   ```

## 🎯 How to Play

### Starting a Game

1. **Connect to Server**: The app automatically connects to the WebSocket server
2. **Join Match**: Enter a match ID to join an existing match
3. **Wait for Opponent**: The game starts when both players are ready

### During the Game

1. **View Prize Card**: See the current prize card value at the center
2. **Select Your Bid**: Tap a card from your hand to select it
3. **Confirm Bid**: Tap the selected card again to confirm
4. **Wait for Reveal**: Both players' bids are revealed simultaneously
5. **See Results**: Winner gets the prize card (and pot if any)
6. **Next Round**: Continue until all 13 rounds are complete

### Winning Strategy

- **Save High Cards**: Use them for high-value prizes
- **Watch the Pot**: Accumulated pot cards can be worth a lot
- **Predict Opponent**: Try to anticipate their moves
- **Manage Resources**: Balance when to bid high vs. low

## 🔌 WebSocket API

### Connection
```javascript
ws://localhost:8000/ws/game/bidwiser/?token=YOUR_AUTH_TOKEN
```

### Outgoing Messages

**Join Match:**
```json
{
  "action": "join_match",
  "match_id": "uuid-here"
}
```

**Select Bid:**
```json
{
  "action": "select_bid",
  "card": 7
}
```

**Confirm Bid:**
```json
{
  "action": "confirm_bid"
}
```

**Play Again:**
```json
{
  "action": "play_again"
}
```

**Quit Game:**
```json
{
  "action": "quit_game"
}
```

### Incoming Messages

**Match Started:**
```json
{
  "type": "match_started",
  "match_id": "uuid",
  "state": { /* game state */ },
  "players": [ /* player info */ ]
}
```

**Bids Revealed:**
```json
{
  "type": "bids_revealed",
  "result": {
    "round": 1,
    "player1_bid": 7,
    "player2_bid": 5,
    "prize_value": 10,
    "is_tie": false,
    "winner_id": "player1-id",
    "points_awarded": 10,
    "current_scores": {
      "player1-id": 10,
      "player2-id": 0
    }
  }
}
```

**Game Over:**
```json
{
  "type": "game_over",
  "results": [
    {
      "user_id": "player1-id",
      "rank": 1,
      "result": "win",
      "total_points": 52,
      "reward_coins": 100
    }
  ]
}
```

## 📁 Project Structure

```
bidwiser-frontend/
├── src/
│   ├── components/
│   │   ├── BidwiserGame.jsx       # Main game component
│   │   ├── BidwiserGame.css
│   │   ├── Lobby.jsx              # Waiting lobby
│   │   ├── Lobby.css
│   │   ├── GameBoard.jsx          # Main game board
│   │   ├── GameBoard.css
│   │   ├── GameOver.jsx           # Results screen
│   │   ├── GameOver.css
│   │   ├── ConnectionStatus.jsx   # Connection indicator
│   │   └── ConnectionStatus.css
│   ├── hooks/
│   │   └── useWebSocket.js        # WebSocket hook
│   ├── App.jsx
│   ├── App.css
│   ├── index.css                  # Global styles
│   └── main.jsx
├── public/
├── package.json
└── README.md
```

## 🎨 Design System

### Colors
- **Primary**: Indigo (#6366f1)
- **Secondary**: Pink (#ec4899)
- **Accent**: Green (#10b981)
- **Background**: Dark slate (#0f172a)

### Typography
- **Font**: Inter (from Google Fonts)
- **Headings**: 700-900 weight
- **Body**: 400-600 weight

### Effects
- **Glassmorphism**: Frosted glass effect on cards
- **Animations**: Smooth transitions and micro-interactions
- **Shadows**: Layered shadows for depth

## 🔧 Configuration

### Environment Variables

Create a `.env` file:
```env
VITE_WS_URL=ws://localhost:8000/ws/game/bidwiser/
VITE_API_URL=http://localhost:8000/api
```

### Authentication

The app expects an auth token in localStorage:
```javascript
localStorage.setItem('auth_token', 'your-token-here');
localStorage.setItem('user_id', 'your-user-id');
```

## 🚀 Build for Production

```bash
npm run build
```

The build output will be in the `dist/` directory.

## 🐛 Troubleshooting

### WebSocket Connection Failed
- Check if backend server is running
- Verify WebSocket URL is correct
- Check CORS settings on backend

### Game State Not Updating
- Check browser console for errors
- Verify WebSocket messages are being received
- Ensure user_id is set in localStorage

### Cards Not Displaying
- Clear browser cache
- Check if game state is loaded
- Verify player data exists in state

## 📝 Development Notes

### Adding New Features
1. Update WebSocket message handlers in `BidwiserGame.jsx`
2. Add new UI components in `components/`
3. Update styles following the design system
4. Test with both real players and bots

### Code Style
- Use functional components with hooks
- Follow React best practices
- Keep components focused and reusable
- Use CSS modules or separate CSS files

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is part of the Dosh Gaming platform.

## 🎯 Future Enhancements

- [ ] Tutorial system for new players
- [ ] Sound effects and music
- [ ] Player profiles and avatars
- [ ] Match history and statistics
- [ ] Leaderboards
- [ ] Tournament mode
- [ ] Spectator mode
- [ ] Chat system
- [ ] Custom card themes

## 📞 Support

For issues or questions:
- Check the documentation
- Review WebSocket API in backend
- Contact the development team

---

**Built with ❤️ for Dosh Gaming**
