import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';
import { CreatePlatformBody } from './create-platform.body';

export class CreatePlatformAdminBody extends CreatePlatformBody {
  @ApiProperty({
    description: 'Offer platform Id',
    example: 1,
  })
  @IsUUID('all')
  @Type(() => String)
  public readonly creatorId!: string;
}
