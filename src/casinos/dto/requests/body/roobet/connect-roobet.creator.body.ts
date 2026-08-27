import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ConnectRoobetCreatorBody {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  public readonly apiUid!: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  public readonly apiToken!: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  public readonly refferalCode!: string;
}
