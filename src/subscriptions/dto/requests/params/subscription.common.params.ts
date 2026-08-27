import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class SubscriptionCommonParams {
  @ApiProperty({ example: 1, description: 'Subscription ID' })
  @Type(() => String)
  @IsUUID('all')
  public readonly subscriptionId!: string;
}
