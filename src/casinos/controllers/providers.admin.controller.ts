import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { ImageFilePipe } from '@app/common/shared/pipes/image-file.pipe';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreateDefaultProviderAdminBody } from '../dto/requests/body/custom/create-default.admin.body';
import { UpdateDefaultProviderAdminBody } from '../dto/requests/body/custom/update-default.admin.body';
import { FindCasinoProvidersAdminQuery } from '../dto/requests/query/find-casino-providers.admin.query';
import { CasinoProviderAdminResponse } from '../dto/responses/casino-provider.admin.response';
import { CasinoProviderPublicResponse } from '../dto/responses/casino-provider.public.response';
import { CasinoProvidersAdminService } from '../services/custom/casino.admin.service';
import { CasinoProviderPublicParams } from '../dto/requests/params/casino-provider.common.params';

@ApiTags('Casinos Providers [AS ADMIN]')
@Controller('/admin/casinos/providers')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.CASINOS_MANAGEMENT])
export class CasinosProvidersAdminController {
  constructor(private readonly casinoProvidersAdminService: CasinoProvidersAdminService) {}

  @ApiOperation({ summary: 'Get All Casino Providers with stats' })
  @TransformResponse(PaginatedResponse(CasinoProviderAdminResponse))
  @Get()
  public async getCasinoProviders(
    @Query() query: FindCasinoProvidersAdminQuery,
  ): Promise<PaginatedResponseShape<CasinoProviderAdminResponse>> {
    return await this.casinoProvidersAdminService.getCasinoProviders(query);
  }

  @ApiOperation({ summary: 'Create system default casino provider' })
  @UseInterceptors(FileInterceptor('providerImage'))
  @TransformResponse(CasinoProviderPublicResponse)
  @Post('/default/create')
  public async createSystemDefaultCasinoProvider(
    @Body() body: CreateDefaultProviderAdminBody,
    @UploadedFile(ImageFilePipe(true)) providerImage: Express.Multer.File,
  ): Promise<CasinoProviderPublicResponse> {
    return await this.casinoProvidersAdminService.createSystemDefaultCasino(
      Object.assign<typeof body, Pick<typeof body, 'providerImage'>>(body, {
        providerImage: providerImage ?? body.providerImage,
      }),
    );
  }

  @ApiOperation({ summary: 'Update system default casino provider' })
  @UseInterceptors(FileInterceptor('providerImage'))
  @TransformResponse(CasinoProviderPublicResponse)
  @Patch('/default/update/:casinoProviderId')
  public async updateSystemDefaultCasinoProvider(
    @Param() params: CasinoProviderPublicParams,
    @Body() body: UpdateDefaultProviderAdminBody,
    @UploadedFile(ImageFilePipe(false)) providerImage: Express.Multer.File,
  ): Promise<CasinoProviderPublicResponse> {
    return await this.casinoProvidersAdminService.updateSystemDefaultCasino(
      params.casinoProviderId,
      Object.assign<typeof body, Pick<typeof body, 'providerImage'>>(body, {
        providerImage: providerImage ?? body.providerImage,
      }),
    );
  }

  @ApiOperation({ summary: 'Delete admin-created system default casino provider' })
  @Delete('/default/:casinoProviderId')
  public async deleteSystemDefaultCasinoProvider(@Param() params: CasinoProviderPublicParams): Promise<void> {
    return await this.casinoProvidersAdminService.deleteSystemDefaultCasino(params.casinoProviderId);
  }
}
