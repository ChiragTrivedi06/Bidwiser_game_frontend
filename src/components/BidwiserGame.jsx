import { useState, useEffect, useRef } from 'react';
import useWebSocket from '../hooks/useWebSocket';
import Lobby from './Lobby';
import GameBoard from './GameBoard';
import GameOver from './GameOver';
import ConnectionStatus from './ConnectionStatus';
import { config } from '../utils/config';
import './BidwiserGame.css';

/**
 * Main Bidwiser Game Component
 * 
 * Game Flow:
 * 1. Connection - Connect to WebSocket
 * 2. Lobby - Wait for match to start
 * 3. Game - Play rounds
 * 4. Game Over - Show results and play again option
 */
const BidwiserGame = () => {
    // WebSocket configuration
    const WS_URL = config.wsUrl;
    const AUTH_TOKEN = localStorage.getItem('auth_token'); // Get from your auth system

    // Game state
    const [gameState, setGameState] = useState('connection'); // connection, lobby, playing, game_over
    const [matchId, setMatchId] = useState(null);
    const [currentState, setCurrentState] = useState(null);
    const [players, setPlayers] = useState([]);
    const [currentPlayer, setCurrentPlayer] = useState(null);
    const [opponent, setOpponent] = useState(null);
    const [lastResult, setLastResult] = useState(null);
    const [finalResults, setFinalResults] = useState(null);
    const [selectedCard, setSelectedCard] = useState(null);
    const [bidConfirmed, setBidConfirmed] = useState(false);
    const [notification, setNotification] = useState(null);
    const [rematchCount, setRematchCount] = useState(0);

    // Track if we have successfully joined the match to prevent double-joins
    const isJoinedRef = useRef(false);

    // WebSocket connection
    const { isConnected, lastMessage, error, sendMessage, disconnect, reconnect } = useWebSocket(WS_URL, AUTH_TOKEN);

    // Handle WebSocket messages
    useEffect(() => {
        if (!lastMessage) return;

        const { type } = lastMessage;
        console.log('Processing message type:', type, lastMessage);

        switch (type) {
            case 'matchmaking_status':
                handleMatchmakingStatus(lastMessage);
                break;

            case 'lobby_update':
                handleLobbyUpdate(lastMessage);
                break;

            case 'match_started':
                handleMatchStarted(lastMessage);
                break;

            case 'match_rejoined':
                handleMatchRejoined(lastMessage);
                break;

            case 'bid_selected':
                handleBidSelected(lastMessage);
                break;

            case 'bid_confirmed':
                handleBidConfirmed(lastMessage);
                break;

            case 'bids_revealed':
                handleBidsRevealed(lastMessage);
                break;

            case 'game_over':
                handleGameOver(lastMessage);
                break;

            case 'player_status':
                handlePlayerStatus(lastMessage);
                break;

            case 'opponent_quit':
                handleOpponentQuit(lastMessage);
                break;

            case 'rematch_created':
                handleRematchCreated(lastMessage);
                break;

            case 'rematch_update':
                handleRematchUpdate(lastMessage);
                break;

            case 'auto_bid_triggered':
                handleAutoBidTriggered(lastMessage);
                break;

            case 'error':
                handleError(lastMessage);
                break;

            default:
                console.warn('Unknown message type:', type);
        }
    }, [lastMessage]);

    // Auto-rejoin match on reconnection
    useEffect(() => {
        if (!isConnected) {
            isJoinedRef.current = false;
        } else if (isConnected && matchId && !isJoinedRef.current) {
            console.log('Connection restored. Re-joining match:', matchId);
            sendMessage({ action: 'join_match', match_id: matchId });
            // Note: We don't set isJoinedRef.current = true here.
            // We wait for the server to confirm with match_rejoined or similar.
        }
    }, [isConnected, matchId, sendMessage]);

    // Message Handlers
    const handleMatchmakingStatus = (data) => {
        setGameState('lobby');
        if (data.lobby_state) {
            setMatchId(data.lobby_state.match_id);
            setPlayers(data.lobby_state.players || []);
            isJoinedRef.current = true; // Mark as joined
        }
        showNotification(data.message || 'Waiting for players...', 'info');
    };

    const handleLobbyUpdate = (data) => {
        if (data.new_player) {
            setPlayers(prev => {
                // Prevent duplicates
                if (prev.some(p => p.id === data.new_player.id)) {
                    return prev;
                }
                return [...prev, data.new_player];
            });

            // Only show notification if it's not me (optional, but good for UX)
            const currentUserId = getCurrentUserId();
            if (data.new_player.id !== currentUserId) {
                showNotification(`${data.new_player.username} joined!`, 'success');
            }
        }
    };

    const handleMatchStarted = (data) => {
        setMatchId(data.match_id);
        setCurrentState(data.state);
        setPlayers(data.players);
        isJoinedRef.current = true; // Mark as joined

        // Identify current player and opponent
        const userId = getCurrentUserId();
        const current = data.players.find(p => p.id === userId);
        const opp = data.players.find(p => p.id !== userId);

        setCurrentPlayer(current);
        setOpponent(opp);
        setGameState('playing');
        showNotification('Match started! Good luck!', 'success');
    };

    const handleMatchRejoined = (data) => {
        setMatchId(data.match_id);
        setCurrentState(data.state);
        setOpponent(data.opponent);
        setGameState('playing');
        isJoinedRef.current = true; // Mark as joined
        showNotification('Reconnected to match!', 'success');
    };

    const handleBidSelected = (data) => {
        setSelectedCard(data.card);
        showNotification('Card selected! Tap again to confirm.', 'info');
    };

    const handleBidConfirmed = (data) => {
        setBidConfirmed(true);
        showNotification('Bid confirmed! Waiting for opponent...', 'success');
    };

    const handleBidsRevealed = (data) => {
        const result = data.result;
        setLastResult(result);

        // Update current state with new scores
        if (result.current_scores && currentState) {
            const newState = { ...currentState };

            Object.keys(result.current_scores).forEach(playerId => {
                if (newState.players[playerId]) {
                    newState.players[playerId].total_points = result.current_scores[playerId];

                    // Remove the bid card from player's hand
                    if (result.player_bids && result.player_bids[playerId]) {
                        const bidCard = result.player_bids[playerId];
                        if (Array.isArray(newState.players[playerId].bid_cards)) {
                            newState.players[playerId].bid_cards = newState.players[playerId].bid_cards.filter(c => c !== bidCard);
                        }
                    }
                }
            });

            // Update round info for next round
            if (result.next_round) {
                newState.current_round = result.next_round;
                newState.current_prize_card = result.next_prize_card;
                newState.pot_cards = result.pot_cards || [];
                // Add timing info for next round
                newState.round_start_time = result.next_round_start_time;
                newState.turn_ends_at = result.next_turn_ends_at;
            }

            setCurrentState(newState);
        }

        // Reset bid state
        setSelectedCard(null);
        setBidConfirmed(false);

        // Show result notification
        const userId = getCurrentUserId();
        if (result.is_tie) {
            showNotification('Tie! Prize added to pot.', 'warning');
        } else if (result.winner_id === userId) {
            showNotification(`You won ${result.points_awarded} points!`, 'success');
        } else {
            showNotification('Opponent won this round.', 'error');
        }
    };

    const handleGameOver = (data) => {
        setFinalResults(data.results);
        setGameState('game_over');
        setRematchCount(0);

        const userId = getCurrentUserId();
        const myResult = data.results.find(r => r.user_id === userId);

        if (myResult) {
            if (myResult.result === 'win') {
                showNotification('🎉 Congratulations! You Won!', 'success');
            } else if (myResult.result === 'draw') {
                showNotification('Game ended in a draw!', 'info');
            } else {
                showNotification('Better luck next time!', 'error');
            }
        }
    };

    const handlePlayerStatus = (data) => {
        if (data.status === 'disconnected') {
            showNotification('Opponent disconnected', 'warning');
            setOpponent(prev => prev ? { ...prev, is_connected: false } : null);
        } else if (data.status === 'connected') {
            showNotification('Opponent reconnected', 'success');
            setOpponent(prev => prev ? { ...prev, is_connected: true } : null);
        }
    };

    const handleOpponentQuit = (data) => {
        showNotification(data.message, 'success');
    };

    const handleRematchCreated = (data) => {
        setMatchId(data.match_id);
        sendMessage({ action: 'join_match', match_id: data.match_id });
        setGameState('lobby');
        showNotification(data.message, 'info');
        setRematchCount(0);
    };

    const handleRematchUpdate = (data) => {
        setRematchCount(data.count);
        showNotification(`Player voted for rematch (${data.count}/2)`, 'info');
    };

    const handleAutoBidTriggered = (data) => {
        showNotification(data.message, 'warning');
    };

    const handleError = (data) => {
        showNotification(data.message || 'An error occurred', 'error');
    };

    // Game Actions
    const joinMatch = (matchId) => {
        sendMessage({ action: 'join_match', match_id: matchId });
    };

    const selectBid = (card) => {
        if (bidConfirmed) return;
        sendMessage({ action: 'select_bid', card });
    };

    const confirmBid = () => {
        if (!selectedCard || bidConfirmed) return;
        sendMessage({ action: 'confirm_bid' });
    };

    const playAgain = () => {
        sendMessage({ action: 'play_again' });
        setFinalResults(null);
        setLastResult(null);
        setSelectedCard(null);
        setBidConfirmed(false);
    };

    const quitGame = () => {
        if (window.confirm('Are you sure you want to quit?')) {
            sendMessage({ action: 'quit_game' });
            resetGame();
        }
    };

    const resetGame = () => {
        setGameState('connection');
        setMatchId(null);
        setCurrentState(null);
        setPlayers([]);
        setCurrentPlayer(null);
        setOpponent(null);
        setLastResult(null);
        setFinalResults(null);
        setSelectedCard(null);
        setBidConfirmed(false);
        isJoinedRef.current = false;
    };

    // Utility Functions
    const getCurrentUserId = () => {
        // This should come from your auth system
        // For now, using a placeholder
        return localStorage.getItem('user_id') || 'user_123';
    };

    const showNotification = (message, type = 'info') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    // Render different views based on game state
    const renderContent = () => {
        if (!isConnected) {
            return (
                <div className="connection-screen">
                    <div className="spinner"></div>
                    <h2>Connecting to server...</h2>
                    {error && <p className="error-text">{error}</p>}
                </div>
            );
        }

        switch (gameState) {
            case 'connection':
                return (
                    <div className="connection-screen fade-in">
                        <h1 className="game-title text-gradient">Bidwiser</h1>
                        <p className="game-subtitle">Strategic Card Bidding Game</p>
                        <div className="match-input-container">
                            <input
                                type="text"
                                placeholder="Enter Match ID"
                                className="match-input"
                                onKeyPress={(e) => {
                                    if (e.key === 'Enter' && e.target.value) {
                                        joinMatch(e.target.value);
                                    }
                                }}
                            />
                            <button
                                className="btn btn-primary"
                                onClick={(e) => {
                                    const input = e.target.previousSibling;
                                    if (input.value) {
                                        joinMatch(input.value);
                                    }
                                }}
                            >
                                Join Match
                            </button>
                        </div>
                    </div>
                );

            case 'lobby':
                return (
                    <Lobby
                        players={players}
                        currentPlayer={currentPlayer}
                        matchId={matchId}
                    />
                );

            case 'playing':
                return (
                    <GameBoard
                        gameState={currentState}
                        currentPlayer={currentPlayer}
                        opponent={opponent}
                        selectedCard={selectedCard}
                        bidConfirmed={bidConfirmed}
                        lastResult={lastResult}
                        onSelectBid={selectBid}
                        onConfirmBid={confirmBid}
                        onQuit={quitGame}
                    />
                );

            case 'game_over':
                return (
                    <GameOver
                        results={finalResults}
                        currentUserId={getCurrentUserId()}
                        onPlayAgain={playAgain}
                        onQuit={resetGame}
                        rematchCount={rematchCount}
                    />
                );

            default:
                return null;
        }
    };

    return (
        <div className="bidwiser-game">
            <ConnectionStatus isConnected={isConnected} />

            {/* Test Buttons */}
            <div className="test-controls" style={{ position: 'fixed', top: '10px', right: '10px', zIndex: 1000, display: 'flex', gap: '10px' }}>
                {isConnected ? (
                    <button
                        onClick={() => disconnect()}
                        style={{ padding: '5px 10px', background: '#ff4d4d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    >
                        Simulate Disconnect
                    </button>
                ) : (
                    <button
                        onClick={() => reconnect()}
                        style={{ padding: '5px 10px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    >
                        Reconnect
                    </button>
                )}
            </div>

            {notification && (
                <div className={`notification notification-${notification.type} fade-in`}>
                    {notification.message}
                </div>
            )}

            <div className="game-container">
                {renderContent()}
            </div>
        </div>
    );
};

export default BidwiserGame;
