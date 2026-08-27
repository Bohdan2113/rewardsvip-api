import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { LeaderboardRecordPublicResponse } from 'src/leaderboards/dto/responses/leaderboard-record.public.response';
import { LiveStreamLeaderboardRecordPublicResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-record.public.response';
import { StaffCommonResponse } from 'src/staffs/dto/responses/staff.common.response';
import { SupportTicketCommonResponse } from 'src/support-tickets/dto/responses/support-ticket.common.response';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { UserMinimalResponse } from '../../../auth/dto/responses/user.minimal.response';
import { ChallengeHistoryCreatorResponse } from '../../../challenges/dto/response/challenge.history.creator.response';
import { OrderUserResponse } from '../../../orders/dto/responses/order.user.response';
import { SupportTicketCategoryUserResponse } from './support-ticket-category.user.response';
import { SupportTicketMessageUserResponse } from './support-ticket-message.user.response';

export class SupportTicketUserResponse extends SupportTicketCommonResponse {
  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Expose()
  @IsOptional()
  @Type(() => String)
  public readonly creatorId!: string | null;

  @ApiProperty({ type: () => UserMinimalResponse, required: true, nullable: true })
  @Expose()
  @IsOptional()
  @Type(() => UserMinimalResponse)
  public readonly creator!: UserMinimalResponse | null;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Expose()
  @IsOptional()
  @Type(() => String)
  public readonly assignedStaffId!: string | null;

  @ApiProperty({ type: () => StaffCommonResponse, required: true, nullable: true })
  @Expose()
  @IsOptional()
  @Type(() => StaffCommonResponse)
  public readonly assignedStaff!: StaffCommonResponse | null;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Expose()
  @IsOptional()
  @Type(() => String)
  public readonly assignedAdminId!: string | null;

  @ApiProperty({ type: () => UserMinimalResponse, required: true, nullable: true })
  @Expose()
  @IsOptional()
  @Type(() => UserMinimalResponse)
  public readonly assignedAdmin!: UserMinimalResponse | null;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly userId!: string;

  @ApiProperty({ type: () => UserMinimalResponse, required: true, nullable: false })
  @Expose()
  @Type(() => UserMinimalResponse)
  public readonly user!: UserMinimalResponse;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Expose()
  @IsOptional()
  @Type(() => String)
  public readonly categoryId!: string | null;

  @ApiProperty({ type: () => SupportTicketCategoryUserResponse, required: true, nullable: true })
  @IsOptional()
  @Expose()
  @Type(() => SupportTicketCategoryUserResponse)
  public readonly category!: SupportTicketCategoryUserResponse | null;

  @ApiProperty({ type: () => OrderUserResponse, required: false, nullable: true })
  @Expose()
  @Type(() => OrderUserResponse)
  public readonly productOrder!: OrderUserResponse | null;

  @ApiProperty({ type: () => ChallengeHistoryCreatorResponse, required: false, nullable: true })
  @Expose()
  @Type(() => ChallengeHistoryCreatorResponse)
  public readonly challengeProgress!: ChallengeHistoryCreatorResponse | null;

  @ApiProperty({ type: () => LeaderboardRecordPublicResponse, required: false, nullable: true })
  @Expose()
  @Type(() => LeaderboardRecordPublicResponse)
  public readonly leaderboardRecord!: LeaderboardRecordPublicResponse | null;

  @ApiProperty({ type: () => LiveStreamLeaderboardRecordPublicResponse, required: false, nullable: true })
  @Expose()
  @Type(() => LiveStreamLeaderboardRecordPublicResponse)
  public readonly liveStreamLeaderboardRecord!: LiveStreamLeaderboardRecordPublicResponse | null;

  @ApiProperty({ type: () => SupportTicketMessageUserResponse, required: true, nullable: true })
  @Expose()
  @Type(() => SupportTicketMessageUserResponse)
  public readonly messages!: SupportTicketMessageUserResponse[];

  static prismaSelect() {
    return {
      ...SupportTicketCommonResponse.prismaSelect(),

      createdAt: true,
      updatedAt: true,
      creatorId: true,
      creator: { select: UserMinimalResponse.prismaSelect() },
      assignedStaffId: true,
      assignedStaff: { select: StaffCommonResponse.prismaSelect() },
      assignedAdminId: true,
      assignedAdmin: { select: UserMinimalResponse.prismaSelect() },
      userId: true,
      user: { select: UserMinimalResponse.prismaSelect() },
      categoryId: true,
      category: { select: SupportTicketCategoryUserResponse.prismaSelect() },
      productOrder: { select: OrderUserResponse.prismaSelect() },
      challengeProgress: { select: ChallengeHistoryCreatorResponse.prismaSelect() },
      leaderboardRecord: { select: LeaderboardRecordPublicResponse.prismaSelect() },
      liveStreamLeaderboardRecord: { select: LiveStreamLeaderboardRecordPublicResponse.prismaSelect() },
      messages: {
        take: 1,
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: SupportTicketMessageUserResponse.prismaSelect(),
      },
    } satisfies Prisma.Args<PrismaService['$']['supportTicket'], 'findUnique'>['select'];
  }
}
