import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';
import { UserCommonParams } from './user.common.params';

export class UserNoteCommonParams extends UserCommonParams {
  @ApiProperty({ example: 1, description: 'User note ID' })
  @Type(() => String)
  @IsUUID('all')
  public readonly noteId!: string;
}
