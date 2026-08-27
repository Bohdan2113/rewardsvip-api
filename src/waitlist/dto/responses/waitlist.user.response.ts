import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsString } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

export class WaitlistUserResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly kickUsername!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly twitchUsername!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly youtubeUsername!: string | null;

  static prismaSelect() {
    return {
      id: true,
      kickUsername: true,
      twitchUsername: true,
      youtubeUsername: true,
    } satisfies Prisma.Args<PrismaService['$']['waitlist'], 'findUnique'>['select'];
  }
}
