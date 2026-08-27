import { Injectable } from '@nestjs/common';
import { CryptrAsync } from 'cryptr';
import { ConfigService } from '../config/config.service';

@Injectable()
export class CryptrService {
  constructor(private readonly config: ConfigService) {}

  private readonly cryptr: CryptrAsync = new CryptrAsync(this.config.get('USER_DATA_SECRET'));

  public async encrypt(value: string): Promise<string> {
    return await this.cryptr.encrypt(value);
  }

  public async decrypt(value: string): Promise<string> {
    try {
      return await this.cryptr.decrypt(value);
    } catch {
      // Backward compatibility for legacy unencrypted secrets
      return value;
    }
  }
}
