import { PrismaService } from '@app/common';
import { ChallengeStatus, Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { ChallengeResponse } from './challenge.response';

export class UserChallengeProgressResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 1 })
  @Expose()
  public readonly userId!: string;

  @ApiProperty({ example: 'IN_PROCESS', enum: ChallengeStatus })
  @Expose()
  public readonly status!: ChallengeStatus;

  @ApiProperty({ example: 1 })
  @Expose()
  public readonly progressDuration!: number;

  @ApiProperty({ example: 3600 })
  @Expose()
  public readonly progressAmount!: string;

  static prismaSelect() {
    return {
      id: true,
      userId: true,
      status: true,
      progressDuration: true,
      progressAmount: true,
    } satisfies Prisma.UserChallengeProgressSelect;
  }
}

export class UserChallengeSystemProgressResponse extends UserChallengeProgressResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Type(() => String)
  @Expose()
  public readonly supportTicketId!: string | null;

  @ApiProperty()
  @Type(() => ChallengeResponse)
  @Expose()
  public readonly storeChallenge!: ChallengeResponse;

  static prismaSelect() {
    return {
      ...UserChallengeProgressResponse.prismaSelect(),
      supportTicketId: true,
      storeChallenge: { select: ChallengeResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['userChallengeProgress'], 'findUnique'>['select'];
  }
}
