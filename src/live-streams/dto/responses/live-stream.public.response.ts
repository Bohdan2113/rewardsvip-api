import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { CreatorPublicResponse } from 'src/creators/dto/responses/creator.public.response';
import { LiveStreamCommonResponse } from 'src/live-streams/dto/responses/live-stream.common.response';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

@Exclude()
export class LiveStreamPublicResponse extends LiveStreamCommonResponse {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: false, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly creatorId!: string;

  @ApiProperty({ type: () => CreatorPublicResponse, isArray: false, required: true, nullable: false })
  @Expose()
  @Type(() => CreatorPublicResponse)
  public readonly creator!: CreatorPublicResponse;

  static prismaSelect() {
    return {
      ...LiveStreamCommonResponse.prismaSelect(),

      creatorId: true,
      creator: { select: CreatorPublicResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['liveStream'], 'findUnique'>['select'];
  }
}
