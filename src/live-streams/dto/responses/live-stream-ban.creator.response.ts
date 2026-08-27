import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { IsDate, IsUUID, ValidateNested } from 'class-validator';
import { LiveStreamPublicResponse } from 'src/live-streams/dto/responses/live-stream.public.response';
import { UserPublicResponse } from 'src/users/dto/responses/user.public.response';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

@Exclude()
export class LiveStreamBanCreatorResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, isArray: false, nullable: false })
  @Expose()
  @IsUUID('all')
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', format: 'date-time', isArray: false, required: true, nullable: false })
  @Expose()
  @IsDate()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', isArray: false, required: true, nullable: false })
  @Expose()
  @IsDate()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', isArray: false, required: true, nullable: false })
  @Expose()
  @IsDate()
  @Type(() => Date)
  public readonly bannedUntil!: Date;

  @ApiProperty({ type: 'string', format: 'uuid', isArray: false, required: true, nullable: false })
  @Expose()
  @IsUUID('all')
  @Type(() => String)
  public readonly userId!: string;

  @ApiProperty({ type: () => UserPublicResponse, isArray: false, required: true, nullable: false })
  @Expose()
  @ValidateNested()
  @Type(() => UserPublicResponse)
  public readonly user!: UserPublicResponse;

  @ApiProperty({ type: 'string', format: 'uuid', isArray: false, required: true, nullable: false })
  @Expose()
  @IsUUID('all')
  @Type(() => String)
  public readonly liveStreamId!: string;

  @ApiProperty({ type: () => LiveStreamPublicResponse, isArray: false, required: true, nullable: false })
  @Expose()
  @ValidateNested()
  @Type(() => LiveStreamPublicResponse)
  public readonly liveStream!: LiveStreamPublicResponse;

  static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      bannedUntil: true,
      userId: true,
      user: { select: UserPublicResponse.prismaSelect() },
      liveStreamId: true,
      liveStream: { select: LiveStreamPublicResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['liveStreamBan'], 'findUnique'>['select'];
  }
}
