import { useEffect, useState } from 'react';
import './GameOver.css';

const GameOver = ({ results, currentUserId, onPlayAgain, onQuit, rematchCount = 0 }) => {
    const [showConfetti, setShowConfetti] = useState(false);

    useEffect(() => {
        const myResult = results?.find(r => r.user_id === currentUserId);
        if (myResult?.result === 'win') {
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 5000);
        }
    }, [results, currentUserId]);

    if (!results || results.length === 0) {
        return (
            <div className="game-over">
                <div className="spinner"></div>
                <p>Loading results...</p>
            </div>
        );
    }

    const myResult = results.find(r => r.user_id === currentUserId);
    const opponentResult = results.find(r => r.user_id !== currentUserId);

    const isWinner = myResult?.result === 'win';
    const isDraw = myResult?.result === 'draw';
    const isLoser = myResult?.result === 'loss';

    return (
        <div className="game-over fade-in">
            {showConfetti && <Confetti />}

            <div className="game-over-container">
                {/* Result Header */}
                <div className="result-header">
                    {isWinner && (
                        <>
                            <h1 className="result-title win text-glow">🎉 Victory! 🎉</h1>
                            <p className="result-subtitle">Congratulations! You won the match!</p>
                        </>
                    )}
                    {isDraw && (
                        <>
                            <h1 className="result-title draw">⚖️ Draw</h1>
                            <p className="result-subtitle">Well played! It's a tie!</p>
                        </>
                    )}
                    {isLoser && (
                        <>
                            <h1 className="result-title loss">Better Luck Next Time</h1>
                            <p className="result-subtitle">Keep practicing to improve!</p>
                        </>
                    )}
                </div>

                {/* Scoreboard */}
                <div className="scoreboard glass">
                    <h2 className="scoreboard-title">Final Scores</h2>
                    <div className="scores-container">
                        {results
                            .sort((a, b) => a.rank - b.rank)
                            .map((result, index) => {
                                const isCurrentPlayer = result.user_id === currentUserId;
                                return (
                                    <div
                                        key={result.user_id}
                                        className={`score-row ${isCurrentPlayer ? 'current-player' : ''} ${result.rank === 1 ? 'winner' : ''
                                            } slide-in-${index % 2 === 0 ? 'left' : 'right'}`}
                                    >
                                        <div className="rank-badge">
                                            {result.rank === 1 ? '🏆' : '🥈'}
                                        </div>
                                        <div className="player-info-score">
                                            <div className="player-name">
                                                {isCurrentPlayer ? 'You' : 'Opponent'}
                                                {result.is_bot && <span className="bot-badge-small">BOT</span>}
                                            </div>
                                            {result.left_match && (
                                                <span className="quit-badge">Quit</span>
                                            )}
                                        </div>
                                        <div className="player-score">
                                            <span className="score-points">{result.total_points}</span>
                                            <span className="score-label">points</span>
                                        </div>
                                        {result.reward_coins !== undefined && (
                                            <div className="reward-coins">
                                                <span className="coins-icon">🪙</span>
                                                <span className="coins-value">+{result.reward_coins}</span>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                    </div>
                </div>

                {/* Match Statistics */}
                <div className="match-stats glass">
                    <h3>Match Statistics</h3>
                    <div className="stats-grid">
                        <div className="stat-item">
                            <span className="stat-label">Your Score</span>
                            <span className="stat-value">{myResult?.total_points || 0}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Opponent Score</span>
                            <span className="stat-value">{opponentResult?.total_points || 0}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Cards Won</span>
                            <span className="stat-value">{myResult?.won_cards?.length || 0}</span>
                        </div>
                        {myResult?.reward_coins !== undefined && (
                            <div className="stat-item highlight">
                                <span className="stat-label">Coins Earned</span>
                                <span className="stat-value">🪙 {myResult.reward_coins}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="game-over-actions">
                    <button className="btn btn-primary btn-large" onClick={onPlayAgain}>
                        🔄 Play Again {rematchCount > 0 && `(${rematchCount}/2)`}
                    </button>
                    <button className="btn btn-outline btn-large" onClick={onQuit}>
                        🏠 Main Menu
                    </button>
                </div>
            </div>
        </div>
    );
};

// Confetti Component
const Confetti = () => {
    const confettiPieces = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 3,
        duration: 3 + Math.random() * 2,
        color: ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6'][Math.floor(Math.random() * 5)]
    }));

    return (
        <div className="confetti-container">
            {confettiPieces.map((piece) => (
                <div
                    key={piece.id}
                    className="confetti-piece"
                    style={{
                        left: `${piece.left}%`,
                        backgroundColor: piece.color,
                        animationDelay: `${piece.delay}s`,
                        animationDuration: `${piece.duration}s`
                    }}
                />
            ))}
        </div>
    );
};

export default GameOver;
