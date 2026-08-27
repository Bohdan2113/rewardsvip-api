import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { Controller, Get, Header, HttpStatus, Param, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { Response } from 'express';
import { GetFilePublicParams } from './dto/requests/params/get-file.public.params';
import { SIGNED_URL_LIFETIME_SECONDS } from './files.consts';
import { FilesService } from './files.service';

@ApiTags('Files [PUBLIC]')
@Controller('/public/files')
@SkipAuth()
@SkipThrottle()
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @ApiOperation({ description: 'Download file by path' })
  @ApiResponse({
    headers: {
      Location: {
        description: 'The URL to redirect to',
        schema: { type: 'string', format: 'uri', example: 'https://s3.nl-1.wasabisys.com' },
      },
    },
  })
  @Header('Cache-Control', `public, max-age=${SIGNED_URL_LIFETIME_SECONDS}, immutable`)
  @Get('/:type/:filename')
  public async findFileByKey(@Param() params: GetFilePublicParams, @Res() res: Response) {
    const signedUrl = await this.filesService.getSignedUrl(`${params.type}/${params.filename}`);
    return res.redirect(HttpStatus.TEMPORARY_REDIRECT, signedUrl);
  }
}
