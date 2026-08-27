import { PrismaService } from '@app/common';
import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { CreateRequestUserBody } from '../dto/requests/body/create-request.user.body';
import { WaitlistUserResponse } from '../dto/responses/waitlist.user.response';

@Injectable()
export class WaitlistUserService {
  constructor(private readonly prisma: PrismaService) {}

  public async createRequest(user: Express.User, body: CreateRequestUserBody) {
    return await this.prisma.$.waitlist.create({
      select: WaitlistUserResponse.prismaSelect(),
      data: {
        userId: user.id,
        kickUsername: body.kickUsername ?? Prisma.skip,
        twitchUsername: body.twitchUsername ?? Prisma.skip,
        youtubeUsername: body.youtubeUsername ?? Prisma.skip,
      },
    });
  }
}
