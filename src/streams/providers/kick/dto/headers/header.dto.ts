import { IsString } from 'class-validator';
import { KickEventType } from '../../types/kick.types';

export class KickHeaders {
  @IsString()
  public readonly 'kick-event-type': KickEventType;

  @IsString()
  public readonly 'kick-event-message-id': string;
}
