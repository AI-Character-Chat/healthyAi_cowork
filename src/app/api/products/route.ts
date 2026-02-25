import { NextResponse } from 'next/server';
import { POPULAR_KEYWORDS } from '@/lib/mock-data';
import { cache } from '@/lib/cache';

export async function GET() {
  return NextResponse.json({
    popularKeywords: POPULAR_KEYWORDS,
    apiStats: cache.getStats(),
    phase: 'Phase 1 - Demo Mode',
    notice: 'API 키 발급 후 실제 쿠팡 파트너스 API로 전환됩니다.',
  });
}
