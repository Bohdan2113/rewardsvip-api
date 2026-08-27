export function isUploadedFile(file: unknown): file is Express.Multer.File {
  if (!file || typeof file !== 'object') return false;

  const candidate = file as Partial<Express.Multer.File>;

  return (
    typeof candidate.originalname === 'string' &&
    typeof candidate.mimetype === 'string' &&
    Buffer.isBuffer(candidate.buffer)
  );
}
