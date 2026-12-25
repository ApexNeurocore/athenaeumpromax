import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectIOSUserAgent,
  detectInstallPlatform,
  detectStandaloneMode,
} from './usePWAInstall.ts';

test('detectIOSUserAgent detects iPhone, iPad, iPod, and touch-enabled iPadOS Macintosh', () => {
  assert.equal(
    detectIOSUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15'),
    true
  );
  assert.equal(
    detectIOSUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', 5),
    true
  );
  assert.equal(
    detectIOSUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', 0),
    false
  );
  assert.equal(
    detectIOSUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/125.0'),
    false
  );
});

test('detectInstallPlatform accurately classifies iOS, Android, and desktop', () => {
  assert.equal(detectInstallPlatform('Mozilla/5.0 (Linux; Android 14; Pixel 8)'), 'android');
  assert.equal(detectInstallPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'), 'ios');
  assert.equal(detectInstallPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/125.0'), 'desktop');
});

test('detectStandaloneMode detects navigator.standalone and display-mode media queries', () => {
  assert.equal(detectStandaloneMode(undefined, true), true);
  assert.equal(
    detectStandaloneMode((q) => ({ matches: q === '(display-mode: standalone)' }), false),
    true
  );
  assert.equal(
    detectStandaloneMode(() => ({ matches: false }), false),
    false
  );
});
