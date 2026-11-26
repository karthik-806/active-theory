import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PerformanceManager,
  QUALITY_PROFILES,
  detectHardwareTier,
} from './performanceManager';

test('detectHardwareTier selects appropriate starting tier for desktop, laptop, mobile, and low-end devices', () => {
  assert.equal(
    detectHardwareTier({
      hardwareConcurrency: 12,
      deviceMemory: 16,
      viewportWidth: 1440,
      devicePixelRatio: 2,
      maxTextureSize: 16384,
    }),
    'ultra',
  );

  assert.equal(
    detectHardwareTier({
      hardwareConcurrency: 6,
      deviceMemory: 8,
      viewportWidth: 1366,
      devicePixelRatio: 1.5,
      maxTextureSize: 8192,
    }),
    'high',
  );

  assert.equal(
    detectHardwareTier({
      hardwareConcurrency: 4,
      deviceMemory: 4,
      viewportWidth: 1280,
      devicePixelRatio: 1,
      maxTextureSize: 8192,
    }),
    'medium',
  );

  assert.equal(
    detectHardwareTier({
      hardwareConcurrency: 8,
      deviceMemory: 8,
      viewportWidth: 390,
      devicePixelRatio: 3,
      isTouchPrimary: true,
    }),
    'medium',
  );

  assert.equal(
    detectHardwareTier({
      hardwareConcurrency: 2,
      deviceMemory: 2,
      viewportWidth: 360,
      devicePixelRatio: 2,
    }),
    'low',
  );
});

test('PerformanceManager stays at ultra when frame rate remains at 60fps', () => {
  let changes = 0;
  const pm = new PerformanceManager({
    initialTier: 'ultra',
    onProfileChange: () => {
      changes += 1;
    },
  });

  for (let i = 0; i < 180; i++) {
    pm.recordFrame(16.67);
  }

  assert.equal(pm.getTier(), 'ultra');
  assert.equal(changes, 0);
  assert.equal(pm.getProfile().particleCount, QUALITY_PROFILES.ultra.particleCount);
  assert.equal(pm.getProfile().shaderComplexity, 'physical-full');
});

test('PerformanceManager dynamically steps down particles and shader complexity when FPS drops below 55fps', () => {
  const transitions: string[] = [];
  const pm = new PerformanceManager({
    initialTier: 'ultra',
    downgradeThresholdFps: 55,
    downgradeCooldownMs: 800,
    onProfileChange: (profile) => {
      transitions.push(profile.tier);
    },
  });

  // Simulate sustained ~42fps (24ms per frame)
  for (let i = 0; i < 160; i++) {
    pm.recordFrame(24);
  }

  assert.deepEqual(transitions, ['high', 'medium', 'low']);
  assert.equal(pm.getTier(), 'low');
  assert.ok(pm.getProfile().particleCount < QUALITY_PROFILES.ultra.particleCount);
  assert.equal(pm.getProfile().shaderComplexity, 'standard');
  assert.equal(pm.getProfile().secondaryLightsEnabled, false);
});

test('PerformanceManager ignores background tab pause spikes above maxFrameDeltaMs', () => {
  const pm = new PerformanceManager({
    initialTier: 'ultra',
    downgradeCooldownMs: 500,
  });

  // Prime with smooth 60fps frames
  for (let i = 0; i < 30; i++) {
    pm.recordFrame(16.6);
  }
  // Simulate returning from a backgrounded tab (2500ms pause)
  assert.equal(pm.recordFrame(2500), false);
  assert.equal(pm.recordFrame(1200), false);
  assert.equal(pm.getTier(), 'ultra');
});

test('PerformanceManager recovers gracefully up to maxTier when FPS stabilizes above 58.5fps', () => {
  const pm = new PerformanceManager({
    initialTier: 'ultra',
    maxTier: 'ultra',
    downgradeCooldownMs: 600,
    upgradeCooldownMs: 1000,
  });

  // Trigger a downgrade to high via ~45fps frames
  for (let i = 0; i < 45; i++) {
    pm.recordFrame(22.2);
  }
  assert.equal(pm.getTier(), 'high');

  // Sustain crisp 60fps (16.5ms) for >3.5s
  for (let i = 0; i < 250; i++) {
    pm.recordFrame(16.5);
  }
  assert.equal(pm.getTier(), 'ultra');
});

test('PerformanceManager skips dynamic scaling when disableDynamicScaling is true (software WebGL)', () => {
  const pm = new PerformanceManager({
    initialTier: 'ultra',
    disableDynamicScaling: true,
  });

  for (let i = 0; i < 120; i++) {
    assert.equal(pm.recordFrame(95), false);
  }
  assert.equal(pm.getTier(), 'ultra');
});
