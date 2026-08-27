import { Logger, OnModuleDestroy, UsePipes, ValidationPipe } from '@nestjs/common';
import {
  GatewayMetadata,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { NestGateway } from '@nestjs/websockets/interfaces/nest-gateway.interface';
import { DefaultEventsMap, Server, Socket } from 'socket.io';
import { PrismaService } from '../../libs/common/src';
import { UserRole } from '../../libs/common/src/prisma/.generated/client';
import { WebSocketEvent } from './websockets.enum';
import { WebSocketsPayloads } from './websockets.interface';

@WebSocketGateway<GatewayMetadata>()
@UsePipes(new ValidationPipe({ transform: true, exceptionFactory: (errors) => new WsException(errors) }))
export class WebSocketsGateway implements NestGateway, OnGatewayConnection, OnGatewayDisconnect, OnModuleDestroy {
  constructor(private readonly prisma: PrismaService) {}

  private readonly logger = new Logger(WebSocketGateway.name);

  @WebSocketServer()
  private readonly server!: Server<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, Pick<Express.User, 'id'>>;

  public async onModuleDestroy() {
    return await this.server.sockets.adapter.close();
  }

  public async handleConnection(
    socket: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, Pick<Express.User, 'id'>>,
  ) {
    if (!socket.request.isAuthenticated()) {
      await socket.join([`PUBLIC`]);
      return await socket.send(WebSocketEvent.NOT_AUTHORIZED);
    }

    Object.assign<typeof socket.data, typeof socket.data>(socket.data, { id: socket.request.user.id });

    await socket.send(WebSocketEvent.AUTHORIZED);
    await socket.join([`PUBLIC`, `PRIVATE:${socket.request.user!.id}`]);
    await socket.join(socket.request.user!.roles.map((role) => `ROLE:${role}`));

    const userConnections = await this.server.in(`PRIVATE:${socket.request.user!.id}`).fetchSockets();

    if (userConnections.length === 1) {
      await this.prisma.$.user.updateMany({ where: { id: socket.request.user!.id }, data: { isOnline: true } });
    }

    return this.logger.debug(`User connected: ${socket.request.user!.id}`);
  }

  public async handleDisconnect(
    socket: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, Pick<Express.User, 'id'>>,
  ) {
    if (!socket.request.isAuthenticated()) {
      return await socket.send(WebSocketEvent.NOT_AUTHORIZED);
    }

    const userConnections = await this.server.in(`PRIVATE:${socket.request.user!.id}`).fetchSockets();

    if (userConnections.length === 0) {
      await this.prisma.user.updateMany({ where: { id: socket.request.user!.id }, data: { isOnline: false } });
    }

    return this.logger.debug(`User disconnected: ${socket.request.user!.id}`);
  }

  public sendToUser<T extends WebSocketEvent>(userId: string, event: T, payload?: WebSocketsPayloads[T]) {
    this.server.to(`PRIVATE:${userId}`).emit(event, payload);
  }

  public sendToUsers<T extends WebSocketEvent>(userIds: string[], event: T, payload?: WebSocketsPayloads[T]) {
    this.server.to(userIds.map((userId) => `PRIVATE:${userId}`)).emit(event, payload);
  }

  public sendToRoles<T extends WebSocketEvent>(roles: UserRole[], event: T, payload?: WebSocketsPayloads[T]) {
    this.server.to(roles.map((role) => `ROLE:${role}`)).emit(event, payload);
  }

  public sendToAll<T extends WebSocketEvent>(event: T, payload?: WebSocketsPayloads[T]) {
    this.server.to(`PUBLIC`).emit(event, payload);
  }
}
