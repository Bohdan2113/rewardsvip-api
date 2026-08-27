import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';
import { LiveStreamCommonParams } from 'src/live-streams/dto/requests/params/live-stream.common.params';

export class SendLiveStreamMessageUserBody extends LiveStreamCommonParams {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsString()
  @IsNotEmpty()
  @Type(() => String)
  public readonly message!: string;
}
