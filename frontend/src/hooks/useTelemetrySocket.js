import { useState, useEffect, useRef, useCallback } from 'react';

export function useTelemetrySocket() {
  const [stations, setStations] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [lastTimestamp, setLastTimestamp] = useState(null);
  const [criticalAlerts, setCriticalAlerts] = useState([]);
  const socketRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  const connect = useCallback(() => {
    // Direct connect to backend port in development, or relative in production
    const isDev = window.location.port === '5173';
    const wsUrl = isDev
      ? `ws://${window.location.hostname || '127.0.0.1'}:8000/ws/telemetry`
      : `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws/telemetry`;

    try {
      const ws = new WebSocket(wsUrl);
      socketRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
          reconnectTimeoutRef.current = null;
        }
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.event === 'TELEMETRY_UPDATE' && Array.isArray(message.stations)) {
            setStations(message.stations);
            setLastTimestamp(message.timestamp);

            // Filter critical alerts
            const criticals = message.stations.filter(
              (s) => s.status === 'CRITICAL' || s.status === 'WARNING'
            );
            setCriticalAlerts(criticals);
          }
        } catch (err) {
          console.error('Failed to parse telemetry message:', err);
        }
      };

      ws.onerror = (error) => {
        console.warn('WebSocket telemetry stream error, attempting fallback...', error);
      };

      ws.onclose = () => {
        setIsConnected(false);
        // Automatic reconnection attempt after 3 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, 3000);
      };
    } catch (e) {
      console.error('WebSocket connection failed to initialize:', e);
      setIsConnected(false);
    }
  }, []);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [connect]);

  return {
    stations,
    isConnected,
    lastTimestamp,
    criticalAlerts,
  };
}
