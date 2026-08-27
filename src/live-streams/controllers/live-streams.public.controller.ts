import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { minutes, Throttle } from '@nestjs/throttler';
import { CreatorsByIdCommonParams } from 'src/creators/dto/requests/params/creators-by-id.common.params';
import { StreamTokenPublicBody } from 'src/live-streams/dto/requests/body/stream-token.public.body';
import { KickPlaybackCommonParams } from 'src/live-streams/dto/requests/params/kick-playback.common.params';
import { LiveStreamCommonParams } from 'src/live-streams/dto/requests/params/live-stream.common.params';
import { StreamTokenPublicParams } from 'src/live-streams/dto/requests/params/stream-token.public.params';
import { FindLiveStreamsMessagesPublicQuery } from 'src/live-streams/dto/requests/query/find-live-streams-messages.public.query';
import { FindLiveStreamsPublicQuery } from 'src/live-streams/dto/requests/query/find-live-streams.public.query';
import { KickPlaybackPublicResponse } from 'src/live-streams/dto/responses/kick-playback.public.response';
import { LiveStreamMessagePublicResponse } from 'src/live-streams/dto/responses/live-stream-message.public.response';
import { LiveStreamSettingsPublicResponse } from 'src/live-streams/dto/responses/live-stream-settings.public.response';
import { LiveStreamPublicResponse } from 'src/live-streams/dto/responses/live-stream.public.response';
import { StreamTokenPublicResponse } from 'src/live-streams/dto/responses/stream-token.public.response';
import { LiveStreamsPublicService } from 'src/live-streams/services/common/live-streams.public.service';
import { StreamEdgeService } from 'src/live-streams/services/common/stream-edge.service';

// Mirror the /api/kick-proxy allowlist (§6.3) — only known Kick CDN hosts may be forwarded to the VM.
const STREAM_PROXY_ALLOWED_HOST_SUFFIXES = ['.kick.com', '.akamaized.net', '.cloudfront.net', '.live-video.net'];

@SkipAuth()
@ApiTags('Live Streams [AS PUBLIC]')
@Controller('/public/live-streams')
export class LiveStreamsPublicController {
  constructor(
    private readonly liveStreamsPublicService: LiveStreamsPublicService,
    private readonly streamEdgeService: StreamEdgeService,
  ) {}

  @ApiOperation({ summary: 'Find live streams' })
  @TransformResponse(PaginatedResponse(LiveStreamPublicResponse))
  @Get('/all')
  public async findManyLiveStreams(
    @Query() query: FindLiveStreamsPublicQuery,
  ): Promise<PaginatedResponseShape<LiveStreamPublicResponse>> {
    return await this.liveStreamsPublicService.findAllLiveStreams(query);
  }

  @ApiOperation({ summary: 'Find global live stream settings' })
  @TransformResponse(LiveStreamSettingsPublicResponse)
  @Get('/settings')
  public async findGlobalLiveStreamSettings(): Promise<LiveStreamSettingsPublicResponse> {
    return await this.liveStreamsPublicService.findGlobalLiveStreamSettings();
  }

  @ApiOperation({ summary: 'Find live stream settings' })
  @TransformResponse(LiveStreamSettingsPublicResponse)
  @Get('/settings/one/by-id/:creatorId')
  public async findLiveStreamSettings(
    @Param() params: CreatorsByIdCommonParams,
  ): Promise<LiveStreamSettingsPublicResponse> {
    return await this.liveStreamsPublicService.findLiveStreamSettings(params.creatorId);
  }

  @ApiOperation({ summary: 'Find one live stream by ID' })
  @TransformResponse(LiveStreamPublicResponse)
  @Get('/one/by-id/:liveStreamId')
  public async findOneLiveStreamById(@Param() params: LiveStreamCommonParams): Promise<LiveStreamPublicResponse> {
    return await this.liveStreamsPublicService.findOneLiveStreamById(params.liveStreamId);
  }

  @ApiOperation({ summary: 'Find one live stream messages' })
  @TransformResponse(PaginatedResponse(LiveStreamMessagePublicResponse))
  @Get('/one/by-id/:liveStreamId/messages/all')
  public async findAllLiveStreamMessages(
    @Param() params: LiveStreamCommonParams,
    @Query() query: FindLiveStreamsMessagesPublicQuery,
  ): Promise<PaginatedResponseShape<LiveStreamMessagePublicResponse>> {
    return await this.liveStreamsPublicService.findAllLiveStreamsMessages(params.liveStreamId, query);
  }

  @ApiOperation({ summary: 'Find Kick HLS playback URL' })
  @TransformResponse(KickPlaybackPublicResponse)
  @Get('/kick-playback/:slug')
  public async findKickPlayback(@Param() params: KickPlaybackCommonParams): Promise<KickPlaybackPublicResponse> {
    return await this.liveStreamsPublicService.findKickPlayback(params.slug);
  }

  @ApiOperation({ summary: 'Mint an edge-proxy stream token for a Kick channel' })
  @HttpCode(HttpStatus.OK)
  @TransformResponse(StreamTokenPublicResponse)
  @Throttle({ default: { limit: 30, ttl: minutes(1) } })
  @Post('/stream-token/:slug')
  public async getStreamToken(
    @Param() params: StreamTokenPublicParams,
    @Body() body: StreamTokenPublicBody,
  ): Promise<StreamTokenPublicResponse> {
    this.assertAllowedPlaybackHost(body.playbackUrl);

    // HYBRID resolver: forward the browser-resolved playback_url to the VM (re-pushed on every mint
    // so the VM always has the freshest URL), then return the playable master URL immediately. The
    // FE's 503-retry with backoff is the cold-start readiness gate (§5) — we do NOT block here.
    await this.streamEdgeService.pushPlaybackUrl(params.slug, body.playbackUrl);

    return this.streamEdgeService.buildPlayUrl(params.slug);
  }

  private assertAllowedPlaybackHost(playbackUrl: string): void {
    let host: string;

    try {
      host = new URL(playbackUrl).hostname.toLowerCase();
    } catch {
      throw new BadRequestException({ code: 'STREAM_PROXY_INVALID_PLAYBACK_URL' });
    }

    const allowed = STREAM_PROXY_ALLOWED_HOST_SUFFIXES.some(
      (suffix) => host === suffix.slice(1) || host.endsWith(suffix),
    );

    if (!allowed) {
      throw new BadRequestException({ code: 'STREAM_PROXY_PLAYBACK_HOST_NOT_ALLOWED' });
    }
  }
}
