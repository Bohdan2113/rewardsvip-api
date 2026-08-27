import { ChatMessage } from '@twurple/chat';
import crypto from 'crypto';

export type KickChannelResponse = {
  active_subscribers_count: number;
  banner_picture: string;
  broadcaster_user_id: number;
  canceled_subscribers_count: number;
  channel_description: string;
  stream_title: string;
  slug: string;
  category: {
    id: number;
    name: string;
    thumbnail: string;
  };
  stream: {
    custom_tags: string[];
    is_live: boolean;
    is_mature: boolean;
    key: string;
    language: string;
    start_time: string;
    thumbnail: string;
    url: string;
    viewer_count: number;
  };
};

export type KickChannelMetadata = {
  id: number;
  user_id: number;
  slug: string;
  is_banned: boolean;
  playback_url: string;
  vod_enabled: boolean;
  subscription_enabled: boolean;
  is_affiliate: boolean;
  followers_count: number;
  subscriber_badges: any[];
  banner_image: { url: string };
  role: null | string;
  muted: boolean;
  follower_badges: any[];
  offline_banner_image: null | string;
  verified: boolean;
  recent_categories: any[];
  can_host: boolean;
  user: {
    id: number;
    username: string;
    agreed_to_terms: boolean;
    email_verified_at: string;
    bio: null | string;
    country: null | string;
    state: null | string;
    city: null | string;
    instagram: null | string;
    twitter: null | string;
    youtube: null | string;
    discord: null | string;
    tiktok: null | string;
    facebook: null | string;
    gender: null | string;
    profile_pic: null | string;
  };
  livestream: null | {
    id: number;
    slug: string;
    channel_id: number;
    created_at: string;
    session_title: string;
    is_live: boolean;
    viewer_count: number;
    thumbnail: { url: string };
  };
  chatroom: {
    id: number;
    chatable_type: string;
    channel_id: number;
    created_at: string;
    updated_at: string;
    chat_mode_old: string;
    chat_mode: string;
    slow_mode: boolean;
    chatable_id: number;
    followers_mode: boolean;
    subscribers_mode: boolean;
    emotes_mode: boolean;
    message_interval: number;
    following_min_duration: number;
  };
};

export type KickWebSocketMessagePayload = {
  id: crypto.UUID;
  chatroom_id: number;
  content: string;
  type: 'message' | 'reply';
  created_at: string;
  sender: { id: number; slug: string; username: string };
  broadcaster: { is_anonymous: boolean; user_id: number; channel_slug: string };
};

export type TwitchWebSocketMessagePayload = {
  text: string;
  user: string;
  channel: string;
  msg: ChatMessage;
};
