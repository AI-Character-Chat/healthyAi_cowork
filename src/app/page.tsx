'use client';

import { useState, useEffect } from 'react';
import SearchBar from '@/components/SearchBar';
import ProductCard from '@/components/ProductCard';
import ComparisonChart from '@/components/ComparisonChart';
import ComplianceBanner from '@/components/ComplianceBanner';
import { ProductScore } from '@/lib/scoring';

export default function Home() {
  const [products, setProducts] = useState<ProductScore[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [popularKeywords, setPopularKeywords] = useState<string[]>([
    '비타민D', '오메가3', '프로바이오틱스', '루테인', '마그네슘',
  ]);
  const [showChart, setShowChart] = useState(false);

  // 인기 검색어 로드
  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        if (data.popularKeywords) {
          setPopularKeywords(data.popularKeywords);
        }
      })
      .catch(() => {});
  }, []);

  const handleSearch = async (searchKeyword: string) => {
    setIsLoading(true);
    setHasSearched(true);
    setKeyword(searchKeyword);
    setProducts([]);
    setSuggestions([]);
    setMessage('');
    setShowChart(false);

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(searchKeyword)}`);
      const data = await res.json();

      if (data.products && data.products.length > 0) {
        setProducts(data.products);
        // 차트는 약간의 딜레이 후 표시 (애니메이션 효과)
        setTimeout(() => setShowChart(true), 300);
      } else {
        setSuggestions(data.suggestions || []);
        setMessage(data.message || '검색 결과가 없습니다.');
      }
    } catch {
      setMessage('검색 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <button onClick={() => { setHasSearched(false); setProducts([]); }} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <span className="text-2xl">💊</span>
            <h1 className="text-lg font-bold text-gray-800">
              건강 가성비 <span className="text-emerald-600">파인더</span>
            </h1>
          </button>
          <div className="flex items-center gap-3">
            <span className="text-xs px-2 py-1 bg-emerald-50 text-emerald-700 rounded-full font-medium">
              Phase 1 · Demo
            </span>
          </div>
        </div>
      </header>

      {/* 메인 영역 */}
      <main className="flex-1">
        {!hasSearched ? (
          /* ===== 메인 검색 화면 (구글 스타일) ===== */
          <div className="flex flex-col items-center justify-center min-h-[calc(100vh-130px)] px-4">
            <div className="text-center mb-10">
              <div className="text-6xl mb-4">💊</div>
              <h2 className="text-3xl font-bold text-gray-900 mb-3">
                건강 가성비 <span className="text-emerald-600">파인더</span>
              </h2>
              <p className="text-gray-500 text-lg">
                AI가 성분 함량 대비 가격을 분석하여<br />
                가장 가성비 좋은 건기식을 찾아드립니다
              </p>
            </div>

            <SearchBar
              onSearch={handleSearch}
              isLoading={isLoading}
              popularKeywords={popularKeywords}
            />

            {/* 스코어 수식 설명 */}
            <div className="mt-12 max-w-md text-center">
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                <p className="text-xs text-gray-500 mb-2">가성비 스코어 산출 공식</p>
                <p className="text-sm font-mono text-gray-700 bg-gray-50 rounded-lg p-3">
                  Score = (핵심성분 총함량 ÷ 판매가) × 리뷰 가중치
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  단순 최저가가 아닌, 단위 성분당 가격이 가장 효율적인 제품을 추천합니다
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* ===== 검색 결과 화면 ===== */
          <div className="max-w-5xl mx-auto px-4 py-6">
            {/* 상단 검색바 */}
            <div className="mb-8">
              <SearchBar
                onSearch={handleSearch}
                isLoading={isLoading}
                popularKeywords={popularKeywords}
              />
            </div>

            {/* 검색 결과 헤더 */}
            {products.length > 0 && (
              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-800">
                  &apos;{keyword}&apos; 가성비 랭킹
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  성분 함량 대비 가격 기준, 상위 {products.length}개 제품
                </p>
              </div>
            )}

            {/* 결과 없음 */}
            {products.length === 0 && !isLoading && message && (
              <div className="text-center py-16">
                <div className="text-5xl mb-4">🔍</div>
                <p className="text-lg text-gray-600 mb-4">{message}</p>
                {suggestions.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-2 mt-4">
                    {suggestions.map(s => (
                      <button
                        key={s}
                        onClick={() => handleSearch(s)}
                        className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full hover:bg-emerald-100 transition-colors"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 제품 리스트 */}
            {products.length > 0 && (
              <div className="grid gap-4 mb-10">
                {products.map((product) => (
                  <ProductCard
                    key={product.productId}
                    rank={product.rank}
                    productName={product.productName}
                    productPrice={product.productPrice}
                    valueScore={product.valueScore}
                    rating={product.rating}
                    ratingCount={product.ratingCount}
                    isRocket={product.isRocket}
                    pricePerMg={product.pricePerMg}
                    ingredients={product.ingredients}
                    totalIngredientAmount={product.totalIngredientAmount}
                    productUrl={product.productUrl}
                  />
                ))}
              </div>
            )}

            {/* 비교 차트 */}
            {showChart && products.length > 1 && (
              <div className="mb-10">
                <h2 className="text-xl font-bold text-gray-800 mb-6">
                  📈 상세 비교 분석
                </h2>
                <ComparisonChart products={products} />
              </div>
            )}
          </div>
        )}
      </main>

      {/* 컴플라이언스 푸터 */}
      <ComplianceBanner />

      {/* 추가 푸터 */}
      <footer className="bg-white border-t border-gray-100 py-4 px-4">
        <div className="max-w-5xl mx-auto text-center text-xs text-gray-400">
          <p>건강 가성비 파인더 © 2026 · AI 기반 건기식 큐레이션 서비스</p>
          <p className="mt-1">
            본 서비스는 건강기능식품의 효능을 보장하지 않으며, 구매 전 전문가 상담을 권장합니다.
          </p>
        </div>
      </footer>
    </div>
  );
}
