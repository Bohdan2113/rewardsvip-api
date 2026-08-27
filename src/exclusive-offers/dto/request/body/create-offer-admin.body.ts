import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';
import { CreateOfferBody } from './create-offer.body';

export class CreateOfferAdminBody extends CreateOfferBody {
  @ApiProperty({
    description: 'Offer platform Id',
    example: 1,
  })
  @IsUUID('all')
  @Type(() => String)
  public readonly creatorId!: string;
}
