import { ApiProperty, OmitType } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { CreatorUserResponse } from 'src/creators/dto/responses/creator.user.response';
import { LiveStreamPublicResponse } from 'src/live-streams/dto/responses/live-stream.public.response';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

@Exclude()
export class LiveStreamUserResponse extends OmitType(LiveStreamPublicResponse, ['creator'] as const) {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: false, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly creatorId!: string;

  @ApiProperty({ type: () => CreatorUserResponse, isArray: false, required: true, nullable: false })
  @Expose()
  @Type(() => CreatorUserResponse)
  public readonly creator!: CreatorUserResponse;

  static prismaSelect(userId: string) {
    return {
      ...LiveStreamPublicResponse.prismaSelect(),

      creatorId: true,
      creator: { select: CreatorUserResponse.prismaSelect(userId) },
    } satisfies Prisma.Args<PrismaService['$']['liveStream'], 'findUnique'>['select'];
  }
}
