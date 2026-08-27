import { Injectable } from '@nestjs/common';
import { PassportSerializer } from '@nestjs/passport';
import { PrismaService } from '../../libs/common/src';
import { UserCommonResponse } from './dto/responses/user.common.response';

@Injectable()
export class AuthSessionSerializer extends PassportSerializer {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  public async serializeUser(
    user: Express.User,
    done: (err: Error | null, user: Pick<Express.User, 'id' | 'sessionVersion'>) => void,
  ) {
    done(null, { id: user.id, sessionVersion: user.sessionVersion });
  }

  public async deserializeUser(
    user: Pick<Express.User, 'id' | 'sessionVersion'>,
    done: (err: Error | null, user?: Express.User | false) => void,
  ) {
    try {
      const exist = await this.prisma.$.user.findFirst({
        select: UserCommonResponse.prismaSelect(),
        where: { id: user.id, sessionVersion: user.sessionVersion, isDeleted: false },
      });

      return done(null, exist || false);
    } catch {
      return done(null, false);
    }
  }
}
