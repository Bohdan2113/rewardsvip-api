import { Global, Module } from '@nestjs/common';
import { WebSocketsGateway } from './websockets.gateway';

@Global()
@Module({
  imports: [],
  controllers: [],
  providers: [WebSocketsGateway],
  exports: [WebSocketsGateway],
})
export class WebSocketsModule {}
