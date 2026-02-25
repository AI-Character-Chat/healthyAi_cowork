interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number; // milliseconds
}

class InMemoryCache {
  private store = new Map<string, CacheEntry<unknown>>();
  private apiCallCount = 0;
  private apiCallResetTime = 0;
  private readonly MAX_API_CALLS_PER_HOUR = 10; // 쿠팡 API 제한

  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.store.delete(key);
      return null;
    }
    
    return entry.data as T;
  }

  set<T>(key: string, data: T, ttlMinutes: number = 60): void {
    this.store.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttlMinutes * 60 * 1000,
    });
  }

  // API 호출 횟수 체크 (시간당 10회 제한)
  canCallAPI(): boolean {
    const now = Date.now();
    
    // 1시간 지났으면 카운터 리셋
    if (now - this.apiCallResetTime > 3600000) {
      this.apiCallCount = 0;
      this.apiCallResetTime = now;
    }
    
    return this.apiCallCount < this.MAX_API_CALLS_PER_HOUR;
  }

  recordAPICall(): void {
    if (Date.now() - this.apiCallResetTime > 3600000) {
      this.apiCallCount = 0;
      this.apiCallResetTime = Date.now();
    }
    this.apiCallCount++;
  }

  getRemainingAPICalls(): number {
    if (Date.now() - this.apiCallResetTime > 3600000) {
      return this.MAX_API_CALLS_PER_HOUR;
    }
    return Math.max(0, this.MAX_API_CALLS_PER_HOUR - this.apiCallCount);
  }

  getNextResetTime(): Date {
    return new Date(this.apiCallResetTime + 3600000);
  }

  clear(): void {
    this.store.clear();
  }

  getStats() {
    return {
      cacheSize: this.store.size,
      apiCallsUsed: this.apiCallCount,
      apiCallsRemaining: this.getRemainingAPICalls(),
      nextResetTime: this.getNextResetTime().toISOString(),
    };
  }
}

// 싱글톤 인스턴스
export const cache = new InMemoryCache();
