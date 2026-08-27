import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsDate, IsEnum, IsOptional, IsString } from 'class-validator';
import { EventType, ProviderEnum } from '../../../../../libs/common/src/prisma/.generated/client';

export class CreateEventCreatorBody {
  @ApiProperty({ enum: EventType, required: true, nullable: false })
  @IsEnum(EventType)
  @Expose()
  @Type(() => String)
  public readonly type!: EventType;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly title!: string;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly description!: string;

  @ApiProperty({ enum: ProviderEnum, required: false, nullable: true })
  @IsEnum(ProviderEnum)
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly platform?: ProviderEnum | null;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly startingAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly endingAt!: Date;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on event',
  })
  public readonly image?: Express.Multer.File | null;
}
