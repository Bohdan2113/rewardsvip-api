import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsDate, IsEnum, IsString, IsUUID } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma, UserCryptoAddressType } from '../../../../libs/common/src/prisma/.generated/client';

export class UserCryptoAddressCreatorResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ enum: UserCryptoAddressType, required: true, nullable: false })
  @IsEnum(UserCryptoAddressType)
  @Expose()
  @Type(() => String)
  public readonly type!: UserCryptoAddressType;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly address!: string | null;

  static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      type: true,
      address: true,
    } satisfies Prisma.Args<PrismaService['$']['userCryptoAddress'], 'findUnique'>['select'];
  }
}
