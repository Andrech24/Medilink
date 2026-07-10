import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: { origin: '*', methods: ['GET', 'POST', 'PATCH'] },
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    client.emit('connected', { message: 'Conectado a MediLink Realtime', clientId: client.id });
  }

  handleDisconnect(_client: Socket) {}

  emit(event: string, payload: unknown) {
    if (this.server) this.server.emit(event, payload);
  }

  @SubscribeMessage('join')
  joinRoom(@ConnectedSocket() client: Socket, @MessageBody() body: { room?: string }) {
    const room = body?.room || 'medilink';
    client.join(room);
    client.emit('joined', { room });
  }
}
