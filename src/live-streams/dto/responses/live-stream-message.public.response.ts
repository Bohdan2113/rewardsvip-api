import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { IsBoolean, IsDate, IsEnum, IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';
import { UserPublicResponse } from 'src/users/dto/responses/user.public.response';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { LiveStreamMessageProvider, Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { LiveStreamUserLevelPublicResponse } from './live-stream-user-level.public.response';

@Exclude()
export class LiveStreamMessagePublicResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, isArray: false, nullable: false })
  @Expose()
  @IsUUID('all')
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'boolean', required: true, isArray: false, nullable: false })
  @Expose()
  @IsBoolean()
  @Type(() => Boolean)
  public readonly isPinned!: boolean;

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

  @ApiProperty({ enum: LiveStreamMessageProvider, isArray: false, required: true, nullable: false })
  @Expose()
  @IsEnum(LiveStreamMessageProvider)
  @Type(() => String)
  public readonly provider!: LiveStreamMessageProvider;

  @ApiProperty({ type: 'string', isArray: false, required: true, nullable: false })
  @Expose()
  @IsString()
  @Type(() => String)
  public readonly message!: string;

  @ApiProperty({ type: 'string', format: 'uuid', isArray: false, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly liveStreamId!: string;

  @ApiProperty({ type: 'string', isArray: false, required: true, nullable: true })
  @Expose()
  @IsOptional()
  @Type(() => String)
  public readonly externalSender!: string | null;

  @ApiProperty({ type: 'string', format: 'uuid', isArray: false, required: true, nullable: true })
  @Expose()
  @IsUUID('all')
  @IsOptional()
  @Type(() => String)
  public readonly senderId!: string | null;

  @ApiProperty({ type: () => UserPublicResponse, isArray: false, required: true, nullable: true })
  @Expose()
  @ValidateNested()
  @IsOptional()
  @Type(() => UserPublicResponse)
  public readonly sender!: UserPublicResponse | null;

  @ApiProperty({ type: () => LiveStreamUserLevelPublicResponse, isArray: false, required: true, nullable: true })
  @Expose()
  @ValidateNested()
  @IsOptional()
  @Type(() => LiveStreamUserLevelPublicResponse)
  public readonly level!: LiveStreamUserLevelPublicResponse | null;

  static prismaSelect() {
    return {
      id: true,
      isPinned: true,
      createdAt: true,
      updatedAt: true,
      provider: true,
      message: true,
      liveStreamId: true,
      creatorId: true,
      externalSender: true,
      senderId: true,
      sender: { select: UserPublicResponse.prismaSelect() },
      level: { select: LiveStreamUserLevelPublicResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['liveStreamMessage'], 'findUnique'>['select'];
  }
}
