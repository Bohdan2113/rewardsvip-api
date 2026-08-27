import { PrismaService } from '@app/common/prisma/prisma.service';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { Prisma, SupportTicketCategoryDefault } from '../../../../libs/common/src/prisma/.generated/client';

export class SupportTicketCategoryUserResponse {
  @ApiProperty({ type: 'string', format: 'uuid' })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string' })
  @Expose()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({ enum: SupportTicketCategoryDefault, required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly default!: SupportTicketCategoryDefault | null;

  static prismaSelect() {
    return {
      id: true,
      name: true,
      default: true,
    } satisfies Prisma.Args<PrismaService['$']['supportTicketCategory'], 'findUnique'>['select'];
  }
}
