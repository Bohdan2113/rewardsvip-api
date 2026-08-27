import { UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { FindTransactionsUserQuery } from '../dto/query/find-transactions.user.query';
import { TransactionUserResponse } from '../dto/responses/transaction.user.response';
import { TransactionUserService } from '../services/transaction.user.service';

@ApiTags('Transactions [AS USER]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@Controller('/user/transactions')
export class TransactionsUserController {
  constructor(private readonly transactionUserService: TransactionUserService) {}

  @ApiOperation({ summary: 'Find all transactions' })
  @TransformResponse(PaginatedResponse(TransactionUserResponse))
  @Get('/all')
  public async findAllTransactions(
    @Query() query: FindTransactionsUserQuery,
    @User() user: Express.User,
  ): Promise<PaginatedResponseShape<TransactionUserResponse>> {
    return await this.transactionUserService.findAllTransactions(user, query);
  }
}
