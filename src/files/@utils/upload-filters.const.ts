import { UnsupportedMediaTypeException } from '@nestjs/common';
import { UPLOAD_IMAGE_DEF } from './uploader.cfg';

const createFileFilter =
  (allowedFileTypes: RegExp[]) =>
  (
    _req: Request,
    file: Express.Multer.File,
    callback: (error: UnsupportedMediaTypeException | null, acceptFile: boolean) => void,
  ): void => {
    const isValid = allowedFileTypes.some((regex) => regex.test(file.originalname));

    if (!isValid) {
      const error = new UnsupportedMediaTypeException({
        message: 'Unsupported file type',
        code: 'SYSTEM_UPLOADER_INVALID_FILE_TYPE',
      });
      return callback(error, false);
    }

    callback(null, true);
  };

export const createImageFileFilter = (allowedFileTypes = UPLOAD_IMAGE_DEF.IMAGE_TYPE) =>
  createFileFilter(allowedFileTypes);
