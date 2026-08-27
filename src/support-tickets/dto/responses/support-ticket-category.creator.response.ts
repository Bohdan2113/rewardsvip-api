import { PrismaService } from '@app/common/prisma/prisma.service';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { Prisma, SupportTicketCategoryDefault } from '../../../../libs/common/src/prisma/.generated/client';

export class SupportTicketCategoryCreatorResponse {
  @ApiProperty({ type: 'string', format: 'uuid' })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({ enum: SupportTicketCategoryDefault, required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly default!: SupportTicketCategoryDefault | null;

  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Expose()
  @Type(() => Number)
  public readonly ticketCount!: number;

  @ApiProperty({ type: 'string', format: 'date-time', example: '2025-07-07T10:11:05.001Z' })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', example: '2025-07-07T10:11:05.001Z' })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  static prismaSelect() {
    return {
      id: true,
      name: true,
      createdAt: true,
      updatedAt: true,
      default: true,
      _count: { select: { tickets: true } },
    } satisfies Prisma.Args<PrismaService['$']['supportTicketCategory'], 'findUnique'>['select'];
  }
}
