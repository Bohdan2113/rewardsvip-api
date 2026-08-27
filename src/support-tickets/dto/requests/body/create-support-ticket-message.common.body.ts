import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateSupportTicketMessageCommonBody {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly message!: string;

  @ApiProperty({ type: 'string', format: 'binary', required: false, nullable: false })
  @IsOptional()
  public readonly image?: Express.Multer.File | undefined;

  @ApiProperty({ type: 'string', format: 'uuid', required: false, nullable: true })
  @IsOptional()
  @IsUUID('all')
  @Type(() => String)
  public readonly repliedMessageId?: string;
}
