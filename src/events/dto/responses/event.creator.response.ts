import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsDate, IsEnum, IsString, IsUUID } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { EventType, ProviderEnum } from '../../../../libs/common/src/prisma/.generated/enums';

export class EventCreatorResponse {
  @ApiProperty({ type: 'string', format: 'uuid' })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ enum: EventType })
  @IsEnum(EventType)
  @Expose()
  @Type(() => String)
  public readonly type!: EventType;

  @ApiProperty({ type: 'string' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly title!: string;

  @ApiProperty({ type: 'string' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly description!: string;

  @ApiProperty({ enum: ProviderEnum, required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly platform!: ProviderEnum | null;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly startingAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly endingAt!: Date;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly imageUrl!: string | null;

  static prismaSelect() {
    return {
      id: true,
      type: true,
      title: true,
      description: true,
      platform: true,
      startingAt: true,
      endingAt: true,
      imageUrl: true,
    } satisfies Prisma.Args<PrismaService['$']['event'], 'findUnique'>['select'];
  }
}
