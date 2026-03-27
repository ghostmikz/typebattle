import { io } from 'socket.io-client';

// Dynamically use whatever host served the page — works for both localhost and LAN IPs
const SERVER_URL = `http://${window.location.hostname}:3001`;

export const socket = io(SERVER_URL, {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});
