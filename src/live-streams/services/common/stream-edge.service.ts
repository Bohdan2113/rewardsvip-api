import { ConfigService, PrismaService } from '@app/common';
import { ProviderEnum } from '@app/common/prisma/.generated/client';
import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { createHmac, randomUUID } from 'node:crypto';
import { firstValueFrom } from 'rxjs';

// Entry-token TTL in seconds — matches the VM sidecar ENTRY_TTL (config.ts) and the plan §6.1.
const ENTRY_TTL = 300;

@Injectable()
export class StreamEdgeService {
  constructor(
    private readonly config: ConfigService,
    private readonly httpService: HttpService,
    private readonly prisma: PrismaService,
  ) {}

  private readonly logger = new Logger(StreamEdgeService.name);

  // ---- Entry token (master playlist) — replicated EXACTLY from stream-edge token-service.ts:35 ----
  private mintEntry(slug: string, sid: string, expires: number): string {
    return createHmac('sha256', this.config.get('STREAM_PROXY_HMAC_SECRET'))
      .update(`entry:kick:${slug}:${sid}:${expires}`)
      .digest('base64url');
  }

  public buildPlayUrl(slug: string): { url: string } {
    const sid = randomUUID();

    const expires = Math.floor(Date.now() / 1000) + ENTRY_TTL;
    const sig = this.mintEntry(slug, sid, expires);
    const origin = this.config.get('STREAM_PROXY_ORIGIN');

    return { url: `${origin}/hls/kick/${slug}/master.m3u8?sid=${sid}&e=${expires}&sig=${sig}` };
  }

  // ---- Control-surface calls (Bearer, over the private VPC: http://10.0.4.5:9443) ----
  private authHeaders() {
    return { headers: { Authorization: `Bearer ${this.config.get('STREAM_PROXY_ADMIN_TOKEN')}` } };
  }

  public async pushPlaybackUrl(slug: string, playbackUrl: string): Promise<void> {
    const base = this.config.get('STREAM_PROXY_CONTROL_URL');

    await firstValueFrom(
      this.httpService.post(
        `${base}/admin/channels/kick/${slug}/playback-url`,
        { url: playbackUrl },
        this.authHeaders(),
      ),
    );
  }

  public async kill(slug: string): Promise<void> {
    const base = this.config.get('STREAM_PROXY_CONTROL_URL');

    await firstValueFrom(this.httpService.post(`${base}/admin/channels/kick/${slug}/kill`, {}, this.authHeaders()));
  }

  public async unkill(slug: string): Promise<void> {
    const base = this.config.get('STREAM_PROXY_CONTROL_URL');

    await firstValueFrom(this.httpService.post(`${base}/admin/channels/kick/${slug}/unkill`, {}, this.authHeaders()));
  }

  /**
   * Admin kill/unkill is keyed by liveStreamId, but the VM control surface is keyed by the Kick slug.
   * The slug lives on the creator User's `oauthTokens` relation (lowercase 'a').
   */
  public async resolveKickSlug(liveStreamId: string): Promise<string> {
    const liveStream = await this.prisma.$.liveStream.findUnique({
      where: { id: liveStreamId },
      select: {
        creator: {
          select: {
            oauthTokens: {
              where: { provider: ProviderEnum.KICK, accountSlug: { not: null } },
              select: { accountSlug: true },
              take: 1,
            },
          },
        },
      },
    });

    if (!liveStream) {
      throw new NotFoundException('live stream not found');
    }

    const slug = liveStream.creator?.oauthTokens?.[0]?.accountSlug;

    if (!slug) {
      throw new BadRequestException({ code: 'NO_KICK_CHANNEL_BOUND' });
    }

    return slug;
  }
}
