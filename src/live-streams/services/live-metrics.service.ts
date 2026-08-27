import { Injectable, Logger } from '@nestjs/common';
import { MetricServiceClient } from '@google-cloud/monitoring';
import { ConfigService } from '@app/common';
import { LiveAnalyticsSnapshot } from './live-analytics.types';

const PREFIX = 'custom.googleapis.com/live/';

@Injectable()
export class LiveMetricsService {
  private readonly log = new Logger(LiveMetricsService.name);
  private client?: MetricServiceClient;
  private projectId?: string;

  constructor(private readonly config: ConfigService) {}

  // Gate only on the feature flag. The GCP project is resolved at write time —
  // either from explicit config or auto-detected from ADC / the Cloud Run
  // metadata server (Cloud Run does NOT set GOOGLE_CLOUD_PROJECT automatically).
  private get enabled() {
    return this.config.liveMetricsEnabled;
  }

  /** Resolve the GCP project once: explicit config wins, else ADC/metadata. */
  private async resolveProject(): Promise<string | undefined> {
    if (this.projectId) return this.projectId;
    if (this.config.gcpProjectId) {
      this.projectId = this.config.gcpProjectId;
      return this.projectId;
    }
    try {
      this.projectId = await this.client!.getProjectId();
    } catch (e) {
      this.log.warn(`live metrics: could not resolve GCP project: ${(e as Error).message}`);
    }
    return this.projectId;
  }

  /** Pure mapping → Cloud Monitoring TimeSeries[] (no I/O). */
  toTimeSeries(s: LiveAnalyticsSnapshot, endSeconds: number, projectId: string) {
    const pt = (v: number) => ({
      interval: { endTime: { seconds: endSeconds } },
      value: { int64Value: v },
    });
    const gauge = (type: string, labels: Record<string, string>, v: number) => ({
      metric: { type: PREFIX + type, labels },
      resource: { type: 'global', labels: { project_id: projectId } },
      points: [pt(v)],
    });

    const out: ReturnType<typeof gauge>[] = [];

    for (const st of s.streams) {
      const l = { creator: st.creator, provider: st.provider };
      out.push(gauge('onsite_viewers', l, st.onsite));
      out.push(gauge('logged_in_viewers', l, st.loggedIn));
      out.push(gauge('provider_viewers', l, st.providerViewers));
    }

    for (const p of s.byProvider) {
      out.push(gauge('active_streams', { provider: p.provider }, p.activeStreams));
    }

    return out;
  }

  async write(s: LiveAnalyticsSnapshot): Promise<void> {
    if (!this.enabled) return;
    this.client ??= new MetricServiceClient();
    const project = await this.resolveProject();
    if (!project) return;
    const endSeconds = Math.floor(Date.parse(s.generatedAt) / 1000);
    const timeSeries = this.toTimeSeries(s, endSeconds, project);
    if (!timeSeries.length) return;
    try {
      for (let i = 0; i < timeSeries.length; i += 200) {
        await this.client.createTimeSeries({
          name: `projects/${project}`,
          timeSeries: timeSeries.slice(i, i + 200) as any,
        });
      }
    } catch (e) {
      this.log.warn(`live metrics write failed: ${(e as Error).message}`);
    }
  }

  async writeProviderSyncOk(provider: 'KICK' | 'TWITCH', ok: boolean, atIso: string): Promise<void> {
    if (!this.enabled) return;
    this.client ??= new MetricServiceClient();
    const project = await this.resolveProject();
    if (!project) return;
    const endSeconds = Math.floor(Date.parse(atIso) / 1000);
    try {
      await this.client.createTimeSeries({
        name: `projects/${project}`,
        timeSeries: [
          {
            metric: { type: PREFIX + 'provider_sync_ok', labels: { provider } },
            resource: { type: 'global', labels: { project_id: project } },
            points: [
              {
                interval: { endTime: { seconds: endSeconds } },
                value: { int64Value: ok ? 1 : 0 },
              },
            ],
          },
        ] as any,
      });
    } catch (e) {
      this.log.warn(`provider_sync_ok write failed: ${(e as Error).message}`);
    }
  }
}
