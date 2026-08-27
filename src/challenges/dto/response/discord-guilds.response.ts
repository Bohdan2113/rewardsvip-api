import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';
import { DiscordIcon } from 'src/streams/api-provider/provider-api/discord/constants/discord.constants';
import { DiscordGuildsType } from 'src/streams/api-provider/provider-api/discord/types/my-guilds.type';

export class ChallengeDiscordGuildsResponse implements Pick<DiscordGuildsType, 'id' | 'name' | 'icon'> {
  @ApiProperty({ example: '885949499497930782', type: 'string' })
  @Expose()
  id!: string;

  @ApiProperty({ example: 'Guild Name', type: 'string' })
  @Expose()
  name!: string;

  @ApiProperty({ example: 'd028b3beb7f74a1cf4515fa38a0847ca', type: 'string' })
  @Expose()
  icon!: string;

  @ApiProperty({ example: 'Icon Url', type: 'string' })
  @Transform(({ obj }) => {
    if (!obj.icon || !obj.id) {
      return '';
    }
    return DiscordIcon(obj.id, obj.icon);
  })
  @Expose()
  iconUrl!: string;
}
