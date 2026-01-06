import './Lobby.css';

const Lobby = ({ players, currentPlayer, matchId }) => {
    return (
        <div className="lobby-container fade-in">
            <div className="lobby-header">
                <h1 className="text-gradient">Waiting for Players</h1>
                <p className="match-id">Match ID: <span>{matchId}</span></p>
            </div>

            <div className="lobby-content">
                <div className="player-slots">
                    {[0, 1].map((index) => {
                        const player = players[index];
                        return (
                            <div
                                key={index}
                                className={`player-slot ${player ? 'filled' : 'empty'} ${player?.id === currentPlayer?.id ? 'current-player' : ''
                                    }`}
                            >
                                {player ? (
                                    <>
                                        <div className="player-avatar">
                                            {player.avatar ? (
                                                <img src={player.avatar} alt={player.username} />
                                            ) : (
                                                <div className="avatar-placeholder">
                                                    {player.username?.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                        </div>
                                        <div className="player-info">
                                            <h3>{player.username}</h3>
                                            {player.is_bot && <span className="bot-badge">BOT</span>}
                                            {player.id === currentPlayer?.id && (
                                                <span className="you-badge">YOU</span>
                                            )}
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="player-avatar empty-avatar">
                                            <div className="spinner"></div>
                                        </div>
                                        <div className="player-info">
                                            <h3>Waiting...</h3>
                                        </div>
                                    </>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="lobby-status">
                    <div className="status-indicator pulse">
                        <div className="dot"></div>
                        <span>Finding opponent...</span>
                    </div>
                    <p className="status-text">
                        {players.length === 1
                            ? 'Waiting for another player to join...'
                            : 'Match will start soon!'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Lobby;
