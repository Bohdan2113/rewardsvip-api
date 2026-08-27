import { applyDecorators, UploadedFile as UploadedFileNative, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';
import multer from 'multer';
import { FileUploadInterceptorOptions } from './uploader.models';
import { UPLOAD_IMAGE_DEF } from './uploader.cfg';
import { createImageFileFilter } from './upload-filters.const';

export namespace UploaderInterceptor {
  export function Image(options?: FileUploadInterceptorOptions) {
    const maxFileSize = options?.maxBytes ?? UPLOAD_IMAGE_DEF.SIZE;
    const maxFiles = options?.maxFiles ?? UPLOAD_IMAGE_DEF.FILE_COUNT;
    const allowedFileTypes = options?.allowedFileTypes ?? UPLOAD_IMAGE_DEF.IMAGE_TYPE;

    return applyDecorators(
      ApiConsumes('multipart/form-data'),
      ApiBody({
        schema: {
          type: 'object',
          properties: { image: { type: 'file' } },
        },
      }),
      UseInterceptors(
        FileInterceptor('image', {
          fileFilter: createImageFileFilter(allowedFileTypes),
          storage: multer.memoryStorage(),
          limits: {
            fileSize: maxFileSize,
            files: maxFiles,
          },
        }),
      ),
    );
  }

  export function UploadedFile() {
    return UploadedFileNative();
  }
}
