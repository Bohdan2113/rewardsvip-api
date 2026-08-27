import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';
import { LiveStreamCommonParams } from 'src/live-streams/dto/requests/params/live-stream.common.params';

export class LiveStreamMessageCommonParams extends LiveStreamCommonParams {
  @ApiProperty({ type: 'string', format: 'uuid', required: false, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  public readonly messageId!: string;
}
