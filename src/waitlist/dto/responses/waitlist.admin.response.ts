import { Prisma, WaitlistStatus } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsEnum } from 'class-validator';
import { UserShortResponse } from '../../../auth/dto/responses/user-short.common.response';
import { WaitlistUserResponse } from './waitlist.user.response';

export class WaitlistAdminResponse extends WaitlistUserResponse {
  @ApiProperty({ enum: WaitlistStatus, required: true, nullable: false })
  @IsEnum(WaitlistStatus)
  @Expose()
  @Type(() => String)
  public readonly status!: WaitlistStatus;

  @ApiProperty({ type: () => UserShortResponse, required: true, nullable: false })
  @Expose()
  @Type(() => UserShortResponse)
  public readonly user!: UserShortResponse;

  static prismaSelect() {
    return {
      ...WaitlistUserResponse.prismaSelect(),

      status: true,
      user: { select: UserShortResponse.prismaSelect() },
    } satisfies Prisma.WaitlistSelect;
  }
}
