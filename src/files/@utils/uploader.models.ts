import { InternalServerErrorException } from '@nestjs/common';

export type FileUploadInterceptorOptions = {
  maxBytes?: number;
  maxFiles?: number;
  allowedFileTypes?: RegExp[];
};

export type FilePayload = Express.Multer.File;

export class FileUploadError extends InternalServerErrorException {
  constructor(
    public readonly message: string,
    public readonly originalError: Error,
  ) {
    super(message, { cause: originalError });
  }
}

export class FileDeleteError extends FileUploadError {}
