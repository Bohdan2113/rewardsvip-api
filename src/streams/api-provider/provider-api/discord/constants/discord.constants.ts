export const DiscordApiUrl = 'https://discord.com/api';
export const DiscordLimitGuilds = 100;
export const DiscordRateLimitGlobalKey = 'Discord:global';
export const DiscordIcon = (id: string, icon: string) => {
  const ext = icon.startsWith('a_') ? 'gif' : 'png';
  return `https://cdn.discordapp.com/icons/${id}/${icon}.${ext}`;
};
