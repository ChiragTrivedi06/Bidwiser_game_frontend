import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Custom hook for WebSocket connection to Bidwiser game
 * 
 * WebSocket URL format: ws://localhost:8000/ws/game/bidwiser/
 * 
 * Message Types:
 * - Outgoing:
 *   - join_match: { action: "join_match", match_id: "uuid" }
 *   - select_bid: { action: "select_bid", card: number }
 *   - confirm_bid: { action: "confirm_bid" }
 *   - play_again: { action: "play_again" }
 *   - quit_game: { action: "quit_game" }
 * 
 * - Incoming:
 *   - matchmaking_status: Waiting for players
 *   - lobby_update: New player joined
 *   - match_started: Game begins
 *   - match_rejoined: Reconnected to active game
 *   - bid_selected: Card selected successfully
 *   - bid_confirmed: Bid confirmed
 *   - bids_revealed: Round results
 *   - game_over: Match completed
 *   - player_status: Connection status
 *   - opponent_quit: Opponent left
 *   - error: Error message
 */
export const useWebSocket = (url, token) => {
    const [isConnected, setIsConnected] = useState(false);
    const [lastMessage, setLastMessage] = useState(null);
    const [error, setError] = useState(null);
    const wsRef = useRef(null);
    const reconnectTimeoutRef = useRef(null);
    const reconnectAttemptsRef = useRef(0);
    const manualDisconnectRef = useRef(false);
    const maxReconnectAttempts = 5;

    const connect = () => {
        manualDisconnectRef.current = false;
        try {
            // Add token to WebSocket URL if provided
            const wsUrl = token ? `${url}?token=${token}` : url;

            const ws = new WebSocket(wsUrl);
            wsRef.current = ws;

            ws.onopen = () => {
                console.log('WebSocket connected');
                setIsConnected(true);
                setError(null);
                reconnectAttemptsRef.current = 0;
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    console.log('WebSocket message received:', data);
                    setLastMessage(data);
                } catch (err) {
                    console.error('Error parsing WebSocket message:', err);
                }
            };

            ws.onerror = (event) => {
                console.error('WebSocket error:', event);
                setError('WebSocket connection error');
            };

            ws.onclose = (event) => {
                console.log('WebSocket disconnected:', event.code, event.reason);
                setIsConnected(false);

                // Attempt to reconnect only if NOT a manual disconnect
                if (!manualDisconnectRef.current && reconnectAttemptsRef.current < maxReconnectAttempts) {
                    const timeout = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
                    console.log(`Reconnecting in ${timeout}ms...`);

                    reconnectTimeoutRef.current = setTimeout(() => {
                        reconnectAttemptsRef.current++;
                        connect();
                    }, timeout);
                } else if (manualDisconnectRef.current) {
                    console.log('Manual disconnect - auto-reconnect disabled');
                } else {
                    setError('Failed to connect after multiple attempts');
                }
            };
        } catch (err) {
            console.error('Error creating WebSocket:', err);
            setError('Failed to create WebSocket connection');
        }
    };

    const disconnect = () => {
        manualDisconnectRef.current = true;
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
        }

        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
        }

        setIsConnected(false);
    };

    const sendMessage = useCallback((message) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            console.log('Sending WebSocket message:', message);
            wsRef.current.send(JSON.stringify(message));
            return true;
        } else {
            console.error('WebSocket is not connected');
            setError('WebSocket is not connected');
            return false;
        }
    }, []);

    useEffect(() => {
        if (url) {
            connect();
        }

        return () => {
            disconnect();
        };
    }, [url, token]);

    return {
        isConnected,
        lastMessage,
        error,
        sendMessage,
        reconnect: connect,
        disconnect
    };
};

export default useWebSocket;
