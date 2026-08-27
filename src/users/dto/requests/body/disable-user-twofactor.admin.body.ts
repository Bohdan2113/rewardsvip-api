import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class DisableUserTwoFactorBody {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: true, nullable: false })
  @IsNotEmpty()
  @IsUUID('4', { each: true })
  @Type(() => String)
  public readonly userIds!: string[];
}
