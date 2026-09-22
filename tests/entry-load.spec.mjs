import { test, expect } from '@playwright/test';

test.use({ channel: 'msedge' });

test.describe('mobile entry', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.50',
  });

  test('never hides the poster behind an unpainted film', async ({ page }) => {
    await page.addInitScript(() => {
      HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('autoplay blocked', 'NotAllowedError'));
      new MutationObserver(() => {
        document.querySelectorAll('video').forEach((video) => {
          video.autoplay = false;
          video.pause();
          video.currentTime = 0;
        });
      }).observe(document, {childList: true, subtree: true});
    });
    await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    const state = await page.locator('.cookbook-scene').evaluate((element) => ({
      filmVisible: element.getAttribute('data-film-visible'),
      posterOpacity: getComputedStyle(element.querySelector('.cookbook-poster')).opacity,
      filmDisplay: getComputedStyle(element.querySelector('.cookbook-film')).display,
      filmReady: element.querySelector('.cookbook-film').readyState,
    }));
    console.log(JSON.stringify(state));
    expect(Number(state.posterOpacity)).toBeGreaterThan(0);
  });
});

test.describe('desktop entry', () => {
  test.use({ viewport: { width: 1280, height: 900 }, hasTouch: false, isMobile: false });

  test('starts preparing the 3D book without waiting for hover', async ({ page }) => {
    await page.goto('http://localhost:4173/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(200);
    await expect(page.locator('.cookbook-scene')).toHaveAttribute('data-ready', 'true', { timeout: 1800 });
  });
});
