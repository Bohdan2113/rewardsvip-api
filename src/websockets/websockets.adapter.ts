import { ConfigService } from '@app/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { createShardedAdapter } from '@socket.io/redis-adapter';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import crypto from 'crypto';
import session from 'express-session';
import helmet from 'helmet';
import { Redis } from 'ioredis';
import passport from 'passport';
import { Server, ServerOptions } from 'socket.io';

export class WebSocketsAdapter extends IoAdapter {
  constructor(private readonly app: NestExpressApplication) {
    super(app);
  }

  private readonly config = this.app.get(ConfigService);

  private readonly serverOptions: Partial<ServerOptions> = {
    transports: ['webtransport', 'websocket'],
    httpCompression: true,

    pingTimeout: 25000,
    pingInterval: 20000,

    cors: this.app.get(ConfigService).getCorsOptions(),
    connectionStateRecovery: { skipMiddlewares: false, maxDisconnectionDuration: 60000 },

    cookie: {
      ...this.app.get(ConfigService).getCookiesOptions(),
      name: `ws_token_${crypto.createHash('md5').update(JSON.stringify(this.config.getCookiesOptions())).digest('hex')}`,
    },
  };

  public connectToRedis() {
    const pubClient = new Redis(this.app.get(ConfigService).get('REDIS_URL'));
    const subClient = new Redis(this.app.get(ConfigService).get('REDIS_URL'));

    this.serverOptions.adapter = createShardedAdapter(pubClient, subClient, { subscriptionMode: 'static' });

    return this;
  }

  public createIOServer(port: number, options?: ServerOptions) {
    const server: Server = super.createIOServer(port, { ...options, ...this.serverOptions });

    /** SESSION STORAGE */
    server.engine.use(cookieParser(this.app.get(ConfigService).get('SESSION_SECRET')));
    server.engine.use(session(this.app.get(ConfigService).getSessionOptions(true)));

    /** PASSPORT AUTH */
    server.engine.use(passport.initialize());
    server.engine.use(passport.session());

    /** ADDITIONAL MIDDLEWARES */
    server.engine.use(compression());
    server.engine.use(helmet());

    return server;
  }
}
