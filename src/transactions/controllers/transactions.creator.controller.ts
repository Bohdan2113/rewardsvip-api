import { StaffPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { FindTransactionsCreatorQuery } from '../dto/query/find-transactions.creator.query';
import { TransactionCreatorResponse } from '../dto/responses/transaction.creator.response';
import { TransactionCreatorService } from '../services/transaction.creator.service';

@ApiTags('Transactions [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@Controller('/creator/transactions')
@AllowedStaffPermissions([StaffPermission.USERS_MANAGEMENT])
export class TransactionsCreatorController {
  constructor(private readonly transactionCreatorService: TransactionCreatorService) {}

  @ApiOperation({ summary: 'Find all transactions' })
  @TransformResponse(PaginatedResponse(TransactionCreatorResponse))
  @Get('/all')
  public async findAllTransactions(
    @Query() query: FindTransactionsCreatorQuery,
    @User() user: Express.User,
  ): Promise<PaginatedResponseShape<TransactionCreatorResponse>> {
    return await this.transactionCreatorService.findAllTransactions(user, query);
  }
}
