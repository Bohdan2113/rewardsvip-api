import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';
import { CreateOfferAdminBody } from './create-offer-admin.body';

export class UpdateOfferAdminBody extends PartialType(CreateOfferAdminBody) {
  @ApiProperty({
    description: 'Offer platform Id',
    example: 1,
  })
  @IsUUID('all')
  @Type(() => String)
  public readonly creatorId!: string;
}
