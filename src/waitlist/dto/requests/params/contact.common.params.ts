import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class ContactIdCommonParams {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly contactId!: string;
}
