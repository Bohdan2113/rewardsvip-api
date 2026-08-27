import { NotificationEmailedType } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum } from 'class-validator';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export class UnsubscribeNotificationsUserBody {
  @ApiProperty({ enum: NotificationEmailedType, isArray: true, required: true, nullable: false })
  @IsEnum(NotificationEmailedType, { each: true })
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly types!: NotificationEmailedType[];
}
