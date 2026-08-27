import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class ClaimOfferBody {
  @ApiProperty({
    description: 'Offer platform Id',
    example: 1,
  })
  @IsUUID()
  @Type(() => String)
  public readonly offerId!: string;
}
