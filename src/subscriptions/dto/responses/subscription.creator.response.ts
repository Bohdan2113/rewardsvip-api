import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsNumber } from 'class-validator';
import { UserCreatorResponse } from 'src/users/dto/responses/user.creator.response';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { PrismaService } from '../../../../libs/common/src/prisma/prisma.service';
import { SubscriptionReferralUserResponse } from '../../../casinos/dto/responses/subscription-referral.user.response';
import { UserNoteCreatorResponse } from '../../../users/dto/responses/user-note.creator.response';
import { SubscriptionUserResponse } from './subscription.user.response';

export class SubscriptionCreatorResponse extends SubscriptionUserResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @IsNumber()
  @Expose()
  @Type(() => String)
  public readonly subscriberId!: string;

  @ApiProperty({ type: () => UserCreatorResponse, required: true, nullable: true })
  @Expose()
  @Type(() => UserCreatorResponse)
  public readonly subscriber!: UserCreatorResponse;

  @ApiProperty({ type: () => UserNoteCreatorResponse, isArray: true, required: true, nullable: true })
  @Expose()
  @Type(() => UserNoteCreatorResponse)
  public readonly notes!: UserNoteCreatorResponse[];

  static prismaSelect() {
    return {
      ...SubscriptionUserResponse.prismaSelect(),

      subscriberId: true,
      subscriber: { select: UserCreatorResponse.prismaSelect(crypto.randomUUID()) },
      referrals: { select: SubscriptionReferralUserResponse.prismaSelect() },
      notes: { select: UserNoteCreatorResponse.prismaSelect(), orderBy: { createdAt: Prisma.SortOrder.desc } },
    } satisfies Prisma.Args<PrismaService['$']['subscription'], 'findUnique'>['select'];
  }
}
