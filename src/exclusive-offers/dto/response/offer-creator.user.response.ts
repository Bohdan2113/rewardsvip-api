import { PickType } from '@nestjs/swagger';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { UserShortResponse } from 'src/auth/dto/responses/user-short.common.response';

export class OfferCreatorUserResponse extends PickType(UserShortResponse, ['username']) {
  static prismaSelect() {
    return {
      username: true,
    } satisfies Prisma.UserSelect;
  }
}
