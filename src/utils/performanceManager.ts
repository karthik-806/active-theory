export type QualityTier = 'ultra' | 'high' | 'medium' | 'low';

export type ShaderComplexity = 'physical-full' | 'physical-lite' | 'standard';

export interface QualityProfile {
  tier: QualityTier;
  particleCount: number;
  spineRibCount: number;
  pixelRatioCap: number;
  shaderComplexity: ShaderComplexity;
  secondaryLightsEnabled: boolean;
  envMapIntensity: number;
}

export interface HardwareSignals {
  hardwareConcurrency?: number;
  deviceMemory?: number;
  viewportWidth: number;
  devicePixelRatio: number;
  maxTextureSize?: number;
  isSoftwareGl?: boolean;
  isTouchPrimary?: boolean;
}

export interface PerformanceManagerOptions {
  initialTier: QualityTier;
  maxTier?: QualityTier;
  downgradeThresholdFps?: number;
  upgradeThresholdFps?: number;
  sampleWindowSize?: number;
  downgradeCooldownMs?: number;
  upgradeCooldownMs?: number;
  maxFrameDeltaMs?: number;
  disableDynamicScaling?: boolean;
  onProfileChange?: (profile: QualityProfile, averageFps: number) => void;
}

export const MAX_PARTICLE_BUDGET = 960;
export const MAX_SPINE_RIB_BUDGET = 26;

export const QUALITY_PROFILES: Record<QualityTier, QualityProfile> = {
  ultra: {
    tier: 'ultra',
    particleCount: 960,
    spineRibCount: 26,
    pixelRatioCap: 2.0,
    shaderComplexity: 'physical-full',
    secondaryLightsEnabled: true,
    envMapIntensity: 1.12,
  },
  high: {
    tier: 'high',
    particleCount: 680,
    spineRibCount: 22,
    pixelRatioCap: 1.5,
    shaderComplexity: 'physical-lite',
    secondaryLightsEnabled: true,
    envMapIntensity: 1.0,
  },
  medium: {
    tier: 'medium',
    particleCount: 400,
    spineRibCount: 16,
    pixelRatioCap: 1.25,
    shaderComplexity: 'standard',
    secondaryLightsEnabled: true,
    envMapIntensity: 0.9,
  },
  low: {
    tier: 'low',
    particleCount: 180,
    spineRibCount: 10,
    pixelRatioCap: 1.0,
    shaderComplexity: 'standard',
    secondaryLightsEnabled: false,
    envMapIntensity: 0.78,
  },
};

const TIER_ORDER: QualityTier[] = ['low', 'medium', 'high', 'ultra'];

export function detectHardwareTier(signals: HardwareSignals): QualityTier {
  const cores = signals.hardwareConcurrency ?? 4;
  const memory = signals.deviceMemory ?? 8;
  const isMobile = signals.viewportWidth < 768 || Boolean(signals.isTouchPrimary);
  const maxTex = signals.maxTextureSize ?? 8192;

  // Software WebGL keeps full scene composition while pacing frames via afterDraw()
  if (signals.isSoftwareGl) {
    return isMobile ? 'medium' : 'ultra';
  }

  // Entry-level / severely constrained devices
  if (cores <= 2 || memory <= 2 || maxTex <= 2048) {
    return 'low';
  }

  // Mobile phones or entry-level laptops (e.g., 4 cores / 4GB RAM)
  if (isMobile || cores <= 4 || memory <= 4 || maxTex <= 4096) {
    return 'medium';
  }

  // Mid-range laptops or high-DPI thin-and-lights
  if (cores < 8 || memory < 8 || signals.viewportWidth < 1200) {
    return 'high';
  }

  return 'ultra';
}

export function probeBrowserHardwareSignals(
  maxTextureSize?: number,
  isSoftwareGl = false,
): HardwareSignals {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      viewportWidth: 1440,
      devicePixelRatio: 1,
      maxTextureSize,
      isSoftwareGl,
    };
  }

  const navWithMem = navigator as Navigator & { deviceMemory?: number };
  const isTouchPrimary =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false;

  return {
    hardwareConcurrency: navigator.hardwareConcurrency,
    deviceMemory: navWithMem.deviceMemory,
    viewportWidth: window.innerWidth,
    devicePixelRatio: window.devicePixelRatio || 1,
    maxTextureSize,
    isSoftwareGl,
    isTouchPrimary,
  };
}

export class PerformanceManager {
  private tierIndex: number;
  private readonly maxTierIndex: number;
  private readonly downgradeThresholdFps: number;
  private readonly upgradeThresholdFps: number;
  private readonly sampleWindowSize: number;
  private readonly downgradeCooldownMs: number;
  private readonly upgradeCooldownMs: number;
  private readonly maxFrameDeltaMs: number;
  private readonly disableDynamicScaling: boolean;
  private readonly onProfileChange?: (
    profile: QualityProfile,
    averageFps: number,
  ) => void;

  private readonly frameDeltas: number[] = [];
  private rollingDeltaSum = 0;
  private elapsedSinceChangeMs = 0;
  private lowFpsDurationMs = 0;
  private highFpsDurationMs = 0;

  constructor(options: PerformanceManagerOptions) {
    const startIdx = TIER_ORDER.indexOf(options.initialTier);
    const maxIdx = TIER_ORDER.indexOf(options.maxTier ?? options.initialTier);

    this.tierIndex = startIdx >= 0 ? startIdx : 2;
    this.maxTierIndex = Math.max(this.tierIndex, maxIdx >= 0 ? maxIdx : 3);
    this.downgradeThresholdFps = options.downgradeThresholdFps ?? 55;
    this.upgradeThresholdFps = options.upgradeThresholdFps ?? 58.5;
    this.sampleWindowSize = options.sampleWindowSize ?? 30;
    this.downgradeCooldownMs = options.downgradeCooldownMs ?? 1500;
    this.upgradeCooldownMs = options.upgradeCooldownMs ?? 5000;
    this.maxFrameDeltaMs = options.maxFrameDeltaMs ?? 250;
    this.disableDynamicScaling = Boolean(options.disableDynamicScaling);
    this.onProfileChange = options.onProfileChange;
  }

  public getTier(): QualityTier {
    return TIER_ORDER[this.tierIndex];
  }

  public getProfile(): QualityProfile {
    return QUALITY_PROFILES[this.getTier()];
  }

  public getAverageFps(): number {
    if (this.frameDeltas.length === 0 || this.rollingDeltaSum <= 0) {
      return 60;
    }
    const avgDeltaMs = this.rollingDeltaSum / this.frameDeltas.length;
    return 1000 / avgDeltaMs;
  }

  public resetWindow(): void {
    this.frameDeltas.length = 0;
    this.rollingDeltaSum = 0;
    this.lowFpsDurationMs = 0;
    this.highFpsDurationMs = 0;
  }

  /**
   * Record an elapsed frame duration in milliseconds and return true if the
   * active QualityProfile changed on this frame.
   */
  public recordFrame(deltaMs: number): boolean {
    if (this.disableDynamicScaling) return false;
    if (!Number.isFinite(deltaMs) || deltaMs <= 0) return false;

    // Ignore tab-backgrounding or debugger pauses so they never trigger false downgrades
    if (deltaMs > this.maxFrameDeltaMs) {
      return false;
    }

    this.frameDeltas.push(deltaMs);
    this.rollingDeltaSum += deltaMs;
    if (this.frameDeltas.length > this.sampleWindowSize) {
      this.rollingDeltaSum -= this.frameDeltas.shift()!;
    }

    this.elapsedSinceChangeMs += deltaMs;

    // Wait until the rolling window is primed enough for a stable FPS reading
    const minSamples = Math.min(15, this.sampleWindowSize);
    if (this.frameDeltas.length < minSamples) {
      return false;
    }

    const avgFps = this.getAverageFps();

    if (avgFps < this.downgradeThresholdFps) {
      this.lowFpsDurationMs += deltaMs;
      this.highFpsDurationMs = 0;

      if (
        this.tierIndex > 0 &&
        this.elapsedSinceChangeMs >= this.downgradeCooldownMs &&
        this.lowFpsDurationMs >= 450
      ) {
        this.tierIndex -= 1;
        this.elapsedSinceChangeMs = 0;
        this.resetWindow();
        this.onProfileChange?.(this.getProfile(), avgFps);
        return true;
      }
    } else if (avgFps >= this.upgradeThresholdFps) {
      this.highFpsDurationMs += deltaMs;
      this.lowFpsDurationMs = 0;

      if (
        this.tierIndex < this.maxTierIndex &&
        this.elapsedSinceChangeMs >= this.upgradeCooldownMs &&
        this.highFpsDurationMs >= 3000
      ) {
        this.tierIndex += 1;
        this.elapsedSinceChangeMs = 0;
        this.resetWindow();
        this.onProfileChange?.(this.getProfile(), avgFps);
        return true;
      }
    } else {
      // Hysteresis deadband (55..58.5fps): decay accumulators gently
      this.lowFpsDurationMs = Math.max(0, this.lowFpsDurationMs - deltaMs * 0.5);
      this.highFpsDurationMs = Math.max(0, this.highFpsDurationMs - deltaMs * 0.5);
    }

    return false;
  }
}
