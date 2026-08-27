import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ConnectPackrushCreatorBody {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  public readonly apiToken!: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  public readonly refferalCode!: string;
}
