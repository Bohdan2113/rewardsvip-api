import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateSupportTicketUserBody {
  @ApiProperty({
    type: 'string',
    format: 'uuid',
    required: false,
    nullable: false,
    description: 'Do not send for create ticket for platform admin',
  })
  @IsUUID('all')
  @IsOptional()
  @Type(() => String)
  public readonly creatorId?: string;

  @ApiProperty({
    type: 'string',
    required: true,
    nullable: false,
    description: 'Title of support ticket',
  })
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly title!: string;

  @ApiProperty({
    type: 'string',
    required: true,
    nullable: false,
    description: 'First message in the support ticket chat',
  })
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly message!: string;

  @ApiProperty({
    type: 'string',
    format: 'uuid',
    required: false,
    nullable: true,
    description: 'Category ID',
  })
  @IsOptional()
  @IsUUID('all')
  @Type(() => String)
  public readonly categoryId?: string | null;
}
