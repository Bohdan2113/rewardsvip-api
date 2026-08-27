import { ConfigService } from '../../../libs/common/src';
import { AchievementDefault } from '../../../libs/common/src/prisma/.generated/client';
import { PrismaTransaction } from '../../../libs/common/src/prisma/prisma.types';

export async function upsertAchivements(prisma: PrismaTransaction, config: ConfigService) {
  await prisma.achievement.upsert({
    select: { id: true },
    where: { default: AchievementDefault.WAGER_START },
    create: {
      name: 'High Stakes Roller',
      description: 'You’ve started your journey. Every big win starts with a single roll!',
      default: AchievementDefault.WAGER_START,
      ico: new URL('/static/achievements/wager_bronze.png', config.get('APP_BE_ORIGIN')).toString(),
    },
    update: {
      name: 'High Stakes Roller',
      description: 'You’ve started your journey. Every big win starts with a single roll!',
      default: AchievementDefault.WAGER_START,
      ico: new URL('/static/achievements/wager_bronze.png', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.achievement.upsert({
    select: { id: true },
    where: { default: AchievementDefault.WAGER_MID },
    create: {
      name: 'Wager Warrior',
      description: 'You’ve pushed through the variance and reached a ruby-level turnover.',
      default: AchievementDefault.WAGER_MID,
      ico: new URL('/static/achievements/wager_ruby.png', config.get('APP_BE_ORIGIN')).toString(),
    },
    update: {
      name: 'Wager Warrior',
      description: 'You’ve pushed through the variance and reached a ruby-level turnover.',
      default: AchievementDefault.WAGER_MID,
      ico: new URL('/static/achievements/wager_ruby.png', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.achievement.upsert({
    select: { id: true },
    where: { default: AchievementDefault.WAGER_MAX },
    create: {
      name: 'The Whale',
      description: 'Maximum turnover achieved. You own the leaderboard now!',
      default: AchievementDefault.WAGER_MAX,
      ico: new URL('/static/achievements/wager_diamond.png', config.get('APP_BE_ORIGIN')).toString(),
    },
    update: {
      name: 'The Whale',
      description: 'Maximum turnover achieved. You own the leaderboard now!',
      default: AchievementDefault.WAGER_MAX,
      ico: new URL('/static/achievements/wager_diamond.png', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.achievement.upsert({
    select: { id: true },
    where: { default: AchievementDefault.WATCH_BRONZE },
    create: {
      name: 'Bronze Resident',
      description: 'You’ve officially spent your first few hours in the lounge.',
      default: AchievementDefault.WATCH_BRONZE,
      ico: new URL('/static/achievements/watch_bronze.png', config.get('APP_BE_ORIGIN')).toString(),
    },
    update: {
      name: 'Bronze Resident',
      description: 'You’ve officially spent your first few hours in the lounge.',
      default: AchievementDefault.WATCH_BRONZE,
      ico: new URL('/static/achievements/watch_bronze.png', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.achievement.upsert({
    select: { id: true },
    where: { default: AchievementDefault.WATCH_SILVER },
    create: {
      name: 'Silver Stream Legend',
      description: 'Hours turned into days. You’re a pillar of this community.',
      default: AchievementDefault.WATCH_SILVER,
      ico: new URL('/static/achievements/watch_silver.png', config.get('APP_BE_ORIGIN')).toString(),
    },
    update: {
      name: 'Silver Stream Legend',
      description: 'Hours turned into days. You’re a pillar of this community.',
      default: AchievementDefault.WATCH_SILVER,
      ico: new URL('/static/achievements/watch_silver.png', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.achievement.upsert({
    select: { id: true },
    where: { default: AchievementDefault.WATCH_EMERALD },
    create: {
      name: 'Emerald Veteran',
      description: 'You’ve been here since the beginning. A true veteran of the chat.',
      default: AchievementDefault.WATCH_EMERALD,
      ico: new URL('/static/achievements/watch_emerald.png', config.get('APP_BE_ORIGIN')).toString(),
    },
    update: {
      name: 'Emerald Veteran',
      description: 'You’ve been here since the beginning. A true veteran of the chat.',
      default: AchievementDefault.WATCH_EMERALD,
      ico: new URL('/static/achievements/watch_emerald.png', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.achievement.upsert({
    select: { id: true },
    where: { default: AchievementDefault.WATCH_CRYSTAL },
    create: {
      name: 'Crystalline Overlord',
      description: "The ultimate proof of loyalty. You've transcended to a legendary status.",
      default: AchievementDefault.WATCH_CRYSTAL,
      ico: new URL('/static/achievements/watch_crystal.png', config.get('APP_BE_ORIGIN')).toString(),
    },
    update: {
      name: 'Crystalline Overlord',
      description: "The ultimate proof of loyalty. You've transcended to a legendary status.",
      default: AchievementDefault.WATCH_CRYSTAL,
      ico: new URL('/static/achievements/watch_crystal.png', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.achievement.upsert({
    select: { id: true },
    where: { default: AchievementDefault.SOCIAL_INSIDER },
    create: {
      name: 'Social Insider',
      description: 'Linked your socials and joined the club. Never miss an update!',
      default: AchievementDefault.SOCIAL_INSIDER,
      ico: new URL('/static/achievements/social_club.png', config.get('APP_BE_ORIGIN')).toString(),
    },
    update: {
      name: 'Social Insider',
      description: 'Linked your socials and joined the club. Never miss an update!',
      default: AchievementDefault.SOCIAL_INSIDER,
      ico: new URL('/static/achievements/social_club.png', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.achievement.upsert({
    select: { id: true },
    where: { default: AchievementDefault.SOCIAL_CLOVER },
    create: {
      name: 'Lucky Follower',
      description: 'Followed on all platforms. Your luck is officially boosted!',
      default: AchievementDefault.SOCIAL_CLOVER,
      ico: new URL('/static/achievements/social_luck.png', config.get('APP_BE_ORIGIN')).toString(),
    },
    update: {
      name: 'Lucky Follower',
      description: 'Followed on all platforms. Your luck is officially boosted!',
      default: AchievementDefault.SOCIAL_CLOVER,
      ico: new URL('/static/achievements/social_luck.png', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.achievement.upsert({
    select: { id: true },
    where: { default: AchievementDefault.COMMUNITY_HERO },
    create: {
      name: 'Number One Fan',
      description: 'Completed all community challenges. The ultimate supporter!',
      default: AchievementDefault.COMMUNITY_HERO,
      ico: new URL('/static/achievements/fan_number_one.png', config.get('APP_BE_ORIGIN')).toString(),
    },
    update: {
      name: 'Number One Fan',
      description: 'Completed all community challenges. The ultimate supporter!',
      default: AchievementDefault.COMMUNITY_HERO,
      ico: new URL('/static/achievements/fan_number_one.png', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.achievement.upsert({
    select: { id: true },
    where: { default: AchievementDefault.EVENT_MVP },
    create: {
      name: 'All-In MVP',
      description: 'For those who participate in every event and special challenge.',
      default: AchievementDefault.EVENT_MVP,
      ico: new URL('/static/achievements/event_mvp.png', config.get('APP_BE_ORIGIN')).toString(),
    },
    update: {
      name: 'All-In MVP',
      description: 'For those who participate in every event and special challenge.',
      default: AchievementDefault.EVENT_MVP,
      ico: new URL('/static/achievements/event_mvp.png', config.get('APP_BE_ORIGIN')).toString(),
    },
  });
}
