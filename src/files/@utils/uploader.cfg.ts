export const UPLOAD_IMAGE_DEF = {
  IMAGE_TYPE: [/\.(jpg|jpeg|avif|png|webp)$/i],
  SIZE: Number(process.env.FILE_UPLOAD_MAX_FILE_SIZE_KB ?? 4096) * 1024,
  FILE_COUNT: 1,
};
