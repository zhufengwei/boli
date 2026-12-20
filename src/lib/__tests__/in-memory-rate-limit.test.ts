import { describe, expect, it } from "vitest";
import { createInMemoryRateLimiter } from "../in-memory-rate-limit";

describe("createInMemoryRateLimiter", () => {
  it("allows the configured number of requests and blocks the next one", () => {
    const limiter = createInMemoryRateLimiter({ windowMs: 1_000, maxRequests: 2 });

    expect(limiter.isRateLimited("buyer-a", 100)).toBe(false);
    expect(limiter.isRateLimited("buyer-a", 101)).toBe(false);
    expect(limiter.isRateLimited("buyer-a", 102)).toBe(true);
  });

  it("starts a new window after the previous one expires", () => {
    const limiter = createInMemoryRateLimiter({ windowMs: 1_000, maxRequests: 1 });

    expect(limiter.isRateLimited("buyer-a", 100)).toBe(false);
    expect(limiter.isRateLimited("buyer-a", 101)).toBe(true);
    expect(limiter.isRateLimited("buyer-a", 1_100)).toBe(false);
  });

  it("bounds storage and shares overflow traffic after the key capacity is reached", () => {
    const limiter = createInMemoryRateLimiter({
      windowMs: 1_000,
      maxRequests: 2,
      maxTrackedKeys: 3,
    });

    expect(limiter.isRateLimited("buyer-a", 100)).toBe(false);
    expect(limiter.isRateLimited("buyer-b", 100)).toBe(false);
    expect(limiter.getTrackedKeyCount()).toBe(2);

    expect(limiter.isRateLimited("buyer-c", 100)).toBe(false);
    expect(limiter.getTrackedKeyCount()).toBe(3);
    expect(limiter.isRateLimited("buyer-d", 100)).toBe(false);
    expect(limiter.isRateLimited("buyer-e", 100)).toBe(true);
    expect(limiter.getTrackedKeyCount()).toBe(3);
  });

  it("reclaims expired identities before allocating new keys", () => {
    const limiter = createInMemoryRateLimiter({
      windowMs: 100,
      maxRequests: 2,
      maxTrackedKeys: 3,
    });

    limiter.isRateLimited("buyer-a", 100);
    limiter.isRateLimited("buyer-b", 100);
    expect(limiter.getTrackedKeyCount()).toBe(2);

    expect(limiter.isRateLimited("buyer-c", 200)).toBe(false);
    expect(limiter.getTrackedKeyCount()).toBe(1);
  });

  it("rejects invalid limiter configuration", () => {
    expect(() => createInMemoryRateLimiter({ windowMs: 0, maxRequests: 1 })).toThrow();
    expect(() => createInMemoryRateLimiter({ windowMs: 1_000, maxRequests: 0 })).toThrow();
    expect(() =>
      createInMemoryRateLimiter({ windowMs: 1_000, maxRequests: 1, maxTrackedKeys: 1 }),
    ).toThrow();
  });
});
