# Bidwiser Game WebSocket Documentation

This document outlines the WebSocket events and messages for the Bidwiser game.

## Connection

**URL:** `ws://<domain>/ws/game/bidwiser/` (Assuming standard routing, exact path depends on `routing.py`)

## Client Requests (Client -> Server)

### 1. Join Match
Joins a specific match. This is usually the first message sent after connection.

```json
{
    "action": "join_match",
    "match_id": "uuid-string"
}
```

### 2. Select Bid (First Tap)
Selects a card to bid. This is the first step of the two-tap bidding process.

```json
{
    "action": "select_bid",
    "card": 5  // Integer value of the card (1-13)
}
```

### 3. Confirm Bid (Second Tap)
Confirms the previously selected card as the final bid.

```json
{
    "action": "confirm_bid"
}
```

### 4. Play Again
Requests to start a new match with the same opponent (or a new one if the opponent leaves).

```json
{
    "action": "play_again"
}
```

### 5. Quit Game
Signals that the player wants to forfeit the current match.

```json
{
    "action": "quit_game"
}
```

---

## Server Responses (Server -> Client)

### 1. Matchmaking Status
Sent when waiting for an opponent in the lobby.

```json
{
    "type": "matchmaking_status",
    "status": "waiting",
    "message": "Waiting for another player",
    "lobby_state": {
        "match_id": "uuid-string",
        "current_players": 1,
        "player_count": 2,
        "players": [
            {
                "id": "user-uuid",
                "username": "PlayerName",
                "avatar": "/media/avatars/image.png",
                "position": 0
            }
        ]
    }
}
```

### 2. Lobby Update
Broadcasted when a new player joins the lobby.

```json
{
    "type": "lobby_update",
    "current_players": 2,
    "player_count": 2,
    "new_player": {
        "id": "user-uuid",
        "username": "NewPlayer",
        "avatar": "/media/avatars/image.png"
    }
}
```

### 3. Match Started
Sent when the match is full and the game begins. Contains the initial game state.

```json
{
    "type": "match_started",
    "match_id": "uuid-string",
    "state": {
        "match_id": "uuid-string",
        "status": "active",
        "current_round": 1,
        "total_rounds": 13,
        "current_prize_card": 8,
        "pot_cards": [],
        "players": {
            "user-uuid-1": { ... },
            "user-uuid-2": { ... }
        }
        // ... other state fields
    },
    "players": [
        {
            "id": "user-uuid",
            "username": "Player1",
            "avatar": "...",
            "is_bot": false,
            "position": 0
        },
        {
            "id": "opponent-uuid",
            "username": "Player2",
            "avatar": "...",
            "is_bot": false,
            "position": 1
        }
    ]
}
```

### 4. Match Rejoined
Sent to a player who reconnects to an active game.

```json
{
    "type": "match_rejoined",
    "match_id": "uuid-string",
    "state": { ... }, // Current game state
    "opponent": {
        "id": "opponent-uuid",
        "username": "OpponentName",
        "avatar": "...",
        "is_bot": false
    }
}
```

### 5. Bid Selected
Confirmation that a card was successfully selected (but not yet confirmed).

```json
{
    "type": "bid_selected",
    "card": 5,
    "message": "Card selected"
}
```

### 6. Bid Confirmed
Confirmation that the bid has been locked in.

```json
{
    "type": "bid_confirmed",
    "message": "Bid confirmed"
}
```

### 7. Bids Revealed (Round Result)
Sent after both players have confirmed their bids. Contains the outcome of the round.

```json
{
    "type": "bids_revealed",
    "result": {
        "round": 1,
        "player1_bid": 5,
        "player2_bid": 3,
        "player_bids": {
            "user-uuid-1": 5,
            "user-uuid-2": 3
        },
        "prize_value": 8,
        "is_tie": false,
        "winner_id": "user-uuid-1",
        "points_awarded": 8,
        "pot_cards": [],
        "message": "Congrats! You've bid a higher value card.",
        "current_scores": {
            "user-uuid-1": 8,
            "user-uuid-2": 0
        },
        "next_round": 2,
        "next_prize_card": 10,  // The prize card for the upcoming round
        "game_over": false
    }
}
```

### 8. Game Over
Sent when the game finishes (all rounds played or a player quits).

```json
{
    "type": "game_over",
    "results": [
        {
            "user_id": "winner-uuid",
            "rank": 1,
            "result": "win", // or "draw"
            "total_points": 50,
            "won_cards": ["8", "10", ...],
            "is_bot": false
        },
        {
            "user_id": "loser-uuid",
            "rank": 2,
            "result": "loss", // or "draw"
            "total_points": 40,
            "won_cards": [...],
            "is_bot": false
        }
    ],
    "forfeited": false // True if the recipient is the one who quit
}
```

### 9. Player Status
Notification when a player connects or disconnects.

```json
{
    "type": "player_status",
    "user_id": "user-uuid",
    "status": "connected" // or "disconnected"
}
```

### 10. Opponent Quit
Sent to the remaining player if their opponent quits the game.

```json
{
    "type": "opponent_quit",
    "message": "Opponent has quit the match. You Win!"
}
```

### 11. Auto-Bid Triggered
Notification if the system auto-bids for a player (e.g., due to timeout).

```json
{
    "type": "auto_bid_triggered",
    "message": "Auto-bid triggered due to inactivity"
}
```

### 12. Rematch Created
Sent in response to `play_again`.

```json
{
    "type": "rematch_created",
    "match_id": "new-match-uuid",
    "message": "Rematch created! Waiting for opponent...", // or "Joining rematch..."
    "action": "join_match",
    "waiting_for_opponent": true // false if joining an existing rematch
}
```

### Error Response
Standard error format for any failed request.

```json
{
    "type": "error",
    "message": "Error description"
}
```
