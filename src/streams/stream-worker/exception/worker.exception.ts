import { WorkerMetaData, WorkerMetaDataWithOriginalStreamId } from '../type/worker.type';
import { parseStreamKey } from '../utils/parsed-hash.util';

export class WorkerExceptionError extends Error {
  constructor(message: string, payload: WorkerMetaData) {
    super(message);

    const parsedStreamKey = parseStreamKey(payload.streamId);

    if (!parsedStreamKey) {
      return;
    }

    const meta: WorkerMetaDataWithOriginalStreamId = {
      ...payload,
      streamId: parsedStreamKey.streamId,
      originalStreamId: parsedStreamKey.originalKey,
    };

    this.metaMapped = meta;
  }

  private readonly metaMapped!: WorkerMetaDataWithOriginalStreamId;

  get meta(): WorkerMetaDataWithOriginalStreamId | undefined {
    return this.metaMapped;
  }
}
