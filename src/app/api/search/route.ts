import { NextRequest, NextResponse } from 'next/server';
import { cache } from '@/lib/cache';
import { rankProducts, ProductScore } from '@/lib/scoring';
import { MOCK_PRODUCTS, POPULAR_KEYWORDS } from '@/lib/mock-data';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const keyword = searchParams.get('q')?.trim() || '';
  
  if (!keyword) {
    return NextResponse.json({ 
      error: '검색어를 입력해주세요.',
      popularKeywords: POPULAR_KEYWORDS,
    }, { status: 400 });
  }

  // 1. 캐시 확인
  const cacheKey = `search:${keyword.toLowerCase()}`;
  const cachedResult = cache.get<ProductScore[]>(cacheKey);
  
  if (cachedResult) {
    return NextResponse.json({
      products: cachedResult,
      source: 'cache',
      keyword,
      apiStats: cache.getStats(),
    });
  }

  // 2. Phase 1: Mock 데이터에서 검색 (API 키 발급 전)
  // Phase 2에서 실제 쿠팡 API + 식약처 데이터로 교체
  let matchedProducts: Omit<ProductScore, 'valueScore' | 'reviewWeight' | 'pricePerMg' | 'rank'>[] = [];
  
  // 키워드 매칭 (부분 일치 지원)
  for (const [key, products] of Object.entries(MOCK_PRODUCTS)) {
    if (key.includes(keyword) || keyword.includes(key)) {
      matchedProducts = products;
      break;
    }
  }

  // 매칭되는 데이터가 없을 때 - 가장 유사한 카테고리 추천
  if (matchedProducts.length === 0) {
    return NextResponse.json({
      products: [],
      keyword,
      suggestions: POPULAR_KEYWORDS,
      message: `'${keyword}'에 대한 결과가 없습니다. 인기 검색어를 참고해 보세요.`,
      apiStats: cache.getStats(),
    });
  }

  // 3. 가성비 스코어 계산 및 랭킹
  const rankedProducts = rankProducts(
    matchedProducts as ProductScore[]
  );

  // 4. 결과 캐싱 (60분)
  cache.set(cacheKey, rankedProducts, 60);

  return NextResponse.json({
    products: rankedProducts.slice(0, 10), // 상위 10개
    keyword,
    totalCount: rankedProducts.length,
    source: 'computed',
    apiStats: cache.getStats(),
  });
}
