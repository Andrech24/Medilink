import { io } from 'socket.io-client';
export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000';
export function makeSocket() { return io(SOCKET_URL, { transports: ['websocket'] }); }
