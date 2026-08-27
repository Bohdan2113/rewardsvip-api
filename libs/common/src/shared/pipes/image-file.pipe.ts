import { FileTypeValidator, MaxFileSizeValidator, ParseFilePipe, UnsupportedMediaTypeException } from '@nestjs/common';

export function ImageFilePipe(fileIsRequired: boolean) {
  return new ParseFilePipe({
    fileIsRequired,
    validators: [
      new MaxFileSizeValidator({
        maxSize: 10 * 1024 * 1024,
      }),
      new FileTypeValidator({
        fileType: /^image\/(?!svg\+xml$).+$/,
        fallbackToMimetype: true,
        skipMagicNumbersValidation: true,
      }),
    ],
  });
}

export class ImagesValidation {
  static async validateImage(file: Express.Multer.File): Promise<Express.Multer.File> {
    try {
      return await ImageFilePipe(true).transform(file);
    } catch {
      throw new UnsupportedMediaTypeException({ code: 'SYSTEM_UPLOADER_INVALID_FILE_TYPE' });
    }
  }
}
