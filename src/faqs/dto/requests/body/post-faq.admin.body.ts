import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsUUID } from 'class-validator';
import { PostFaqCreatorBody } from 'src/faqs/dto/requests/body/post-faq.creator.body';

export class PostFaqAdminBody extends PostFaqCreatorBody {
  @ApiProperty({ type: 'string', format: 'uuid', required: false, nullable: false })
  @IsUUID('all')
  @IsOptional()
  @Type(() => String)
  public readonly creatorId?: string;
}
