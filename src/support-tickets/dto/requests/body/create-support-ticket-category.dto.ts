import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateSupportTicketCategoryBody {
  @ApiProperty({
    description: 'The name of the support ticket category',
    example: 'Technical Support',
  })
  @IsNotEmpty()
  @IsString()
  public readonly name!: string;
}
