import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class CloseUserSessionsBody {
  @ApiProperty({ type: 'string', isArray: true, required: true, nullable: false })
  @IsNotEmpty()
  @IsUUID(undefined, { each: true })
  @Type(() => String)
  public readonly sessionIds!: string[];
}
