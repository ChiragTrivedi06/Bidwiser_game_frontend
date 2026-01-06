import { useState, useEffect } from 'react';
import './GameBoard.css';

const GameBoard = ({
    gameState,
    currentPlayer,
    opponent,
    selectedCard,
    bidConfirmed,
    lastResult,
    onSelectBid,
    onConfirmBid,
    onQuit
}) => {
    const [showResult, setShowResult] = useState(false);
    const [timeLeft, setTimeLeft] = useState(null);
    const [isBufferActive, setIsBufferActive] = useState(false);

    // Timer Logic
    useEffect(() => {
        if (!gameState) return;

        const updateTimer = () => {
            const now = Date.now() / 1000; // current time in seconds
            const roundStartTime = gameState.round_start_time;
            const turnEndsAt = new Date(gameState.turn_ends_at).getTime() / 1000;

            if (now < roundStartTime) {
                // Buffer period active
                setIsBufferActive(true);
                const remaining = roundStartTime - now;
                setTimeLeft(remaining > 0 ? remaining : 0);
            } else {
                // Buffer ended, turn period active
                setIsBufferActive(false);
                const remaining = turnEndsAt - now;
                setTimeLeft(remaining > 0 ? remaining : 0);
            }
        };

        // Initial update
        updateTimer();

        // Set interval for every 100ms for smoother countdown if showing decimals, 
        // or 1s for standard countdown.
        const timerInterval = setInterval(updateTimer, 1000);

        return () => clearInterval(timerInterval);
    }, [gameState]);

    useEffect(() => {
        if (lastResult) {
            setShowResult(true);
            const timer = setTimeout(() => setShowResult(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [lastResult]);

    if (!gameState) {
        return (
            <div className="game-board">
                <div className="spinner"></div>
                <p>Loading game...</p>
            </div>
        );
    }

    const userId = currentPlayer?.id || localStorage.getItem('user_id');
    const playerData = gameState.players?.[userId];
    const opponentId = Object.keys(gameState.players || {}).find(id => id !== userId);
    const opponentData = gameState.players?.[opponentId];

    if (!playerData) {
        return (
            <div className="game-board">
                <p>Error: Player data not found</p>
            </div>
        );
    }

    const currentPrizeCard = gameState.current_prize_card;
    const potCards = gameState.pot_cards || [];
    const currentRound = gameState.current_round;
    const totalRounds = gameState.total_rounds || 13;

    return (
        <div className="game-board fade-in">
            {/* Header */}
            <div className="game-header">
                <div className="round-info">
                    <span className="round-label">Round</span>
                    <span className="round-number">{currentRound}/{totalRounds}</span>
                </div>

                {/* Timer Display */}
                <div className={`timer-container ${isBufferActive ? 'buffer' : 'turn'}`}>
                    <span className="timer-label">
                        {isBufferActive
                            ? (currentRound === 1 && timeLeft > (gameState.round_buffer_seconds || 3)
                                ? "Match starts in:"
                                : "Next round in:")
                            : "Time Left:"}
                    </span>
                    <span className={`timer-value ${timeLeft < 5 && !isBufferActive ? 'low-time' : ''}`}>
                        {isBufferActive
                            ? `${timeLeft?.toFixed(1)}s`
                            : `${Math.ceil(timeLeft)}s`
                        }
                    </span>
                </div>

                <button className="btn-quit" onClick={onQuit}>
                    Quit
                </button>
            </div>

            {/* Opponent Section */}
            <div className="opponent-section slide-in-left">
                <div className="player-card">
                    <div className="player-avatar-small">
                        {opponent?.avatar ? (
                            <img src={opponent.avatar} alt={opponent.username} />
                        ) : (
                            <div className="avatar-placeholder-small">
                                {opponent?.username?.charAt(0).toUpperCase() || 'O'}
                            </div>
                        )}
                    </div>
                    <div className="player-details">
                        <h3>{opponent?.username || 'Opponent'}</h3>
                        {opponent?.is_bot && <span className="bot-badge-small">BOT</span>}
                        <div className="score-display">
                            <span className="score-label">Score:</span>
                            <span className="score-value">{opponentData?.total_points || 0}</span>
                        </div>
                        {opponent?.is_connected === false && (
                            <div className="disconnected-badge">Disconnected</div>
                        )}
                    </div>
                </div>
                <div className="opponent-status">
                    {opponentData?.bid_confirmed ? (
                        <div className="status-ready">✓ Ready</div>
                    ) : (
                        <div className="status-waiting pulse">Bidding...</div>
                    )}
                </div>
            </div>

            {/* Prize Card Section */}
            <div className="prize-section">
                <div className="prize-label">Prize Card</div>
                <div className="prize-card-container">
                    <div className={`prize-card glow ${isBufferActive ? 'card-animating' : ''}`}>
                        <div className="card-value">{currentPrizeCard}</div>
                    </div>
                    {potCards.length > 0 && (
                        <div className="pot-indicator bounce">
                            <span className="pot-label">Pot:</span>
                            <span className="pot-value">{potCards.length} cards</span>
                            <span className="pot-total">({potCards.reduce((a, b) => a + b, 0)} pts)</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Result Display */}
            {showResult && lastResult && (
                <div className="result-overlay fade-in">
                    <div className="result-card glass">
                        {lastResult.is_tie ? (
                            <>
                                <h2 className="result-title tie">⚖️ Tie!</h2>
                                <p className="result-message">{lastResult.message}</p>
                            </>
                        ) : lastResult.winner_id === userId ? (
                            <>
                                <h2 className="result-title win">🎉 You Won!</h2>
                                <p className="result-points">+{lastResult.points_awarded} points</p>
                                <p className="result-message">{lastResult.message}</p>
                            </>
                        ) : (
                            <>
                                <h2 className="result-title loss">Opponent Won</h2>
                                <p className="result-message">Better luck next round!</p>
                            </>
                        )}
                        <div className="result-bids">
                            <div className="bid-comparison">
                                <div className="your-bid">
                                    <span>Your Bid</span>
                                    <div className="bid-card">{lastResult.player1_bid}</div>
                                </div>
                                <div className="vs">VS</div>
                                <div className="opponent-bid">
                                    <span>Opponent</span>
                                    <div className="bid-card">{lastResult.player2_bid}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Current Player Section */}
            <div className="player-section slide-in-right">
                <div className="player-card current">
                    <div className="player-avatar-small">
                        {currentPlayer?.avatar ? (
                            <img src={currentPlayer.avatar} alt={currentPlayer.username} />
                        ) : (
                            <div className="avatar-placeholder-small">
                                {currentPlayer?.username?.charAt(0).toUpperCase() || 'Y'}
                            </div>
                        )}
                    </div>
                    <div className="player-details">
                        <h3>{currentPlayer?.username || 'You'}</h3>
                        <span className="you-badge-small">YOU</span>
                        <div className="score-display">
                            <span className="score-label">Score:</span>
                            <span className="score-value">{playerData.total_points || 0}</span>
                        </div>
                    </div>
                </div>

                {/* Bid Cards */}
                <div className={`bid-cards-section ${isBufferActive ? 'cards-locked' : ''}`}>
                    <div className="bid-cards-label">
                        {isBufferActive ? (
                            <span className="buffer-label">Wait for bidding round...</span>
                        ) : bidConfirmed ? (
                            <span className="confirmed-label">✓ Bid Confirmed</span>
                        ) : selectedCard ? (
                            <span className="selected-label">Tap again to confirm</span>
                        ) : (
                            <span>Select your bid card</span>
                        )}
                    </div>
                    <div className="bid-cards-grid">
                        {playerData.bid_cards?.map((card) => (
                            <button
                                key={card}
                                className={`bid-card-btn ${selectedCard === card ? 'selected' : ''} ${bidConfirmed || isBufferActive ? 'disabled' : ''
                                    }`}
                                onClick={() => {
                                    if (!bidConfirmed && !isBufferActive) {
                                        if (selectedCard === card) {
                                            onConfirmBid();
                                        } else {
                                            onSelectBid(card);
                                        }
                                    }
                                }}
                                disabled={bidConfirmed || isBufferActive}
                            >
                                <div className="card-inner">
                                    <span className="card-number">{card}</span>
                                    {selectedCard === card && !bidConfirmed && !isBufferActive && (
                                        <div className="card-selected-indicator">✓</div>
                                    )}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GameBoard;
