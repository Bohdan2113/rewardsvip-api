import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { FindTransactionsAdminQuery } from '../dto/query/find-transactions.admin.query';
import { TransactionCreatorResponse } from '../dto/responses/transaction.creator.response';
import { TransactionAdminService } from '../services/transaction.admin.service';
import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';

@ApiTags('Transactions [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.USERS_MANAGEMENT])
@Controller('/admin/transactions')
export class TransactionsAdminController {
  constructor(private readonly transactionAdminService: TransactionAdminService) {}

  @ApiOperation({ summary: 'Find all transactions' })
  @TransformResponse(PaginatedResponse(TransactionCreatorResponse))
  @Get('/all')
  public async findAllTransactions(
    @Query() query: FindTransactionsAdminQuery,
  ): Promise<PaginatedResponseShape<TransactionCreatorResponse>> {
    return await this.transactionAdminService.findAllTransactions(query);
  }
}
