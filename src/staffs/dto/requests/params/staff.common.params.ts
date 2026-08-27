import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class StaffCommonParams {
  @ApiProperty({ example: 1, description: 'Staff ID' })
  @Type(() => String)
  @IsUUID('all')
  public readonly staffId!: string;
}
