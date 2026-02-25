'use client';

interface ProductCardProps {
  rank: number;
  productName: string;
  productPrice: number;
  valueScore: number;
  rating: number;
  ratingCount: number;
  isRocket: boolean;
  pricePerMg: number;
  ingredients: { name: string; amount: number; dailyValue: number }[];
  totalIngredientAmount: number;
  productUrl: string;
}

export default function ProductCard({
  rank,
  productName,
  productPrice,
  valueScore,
  rating,
  ratingCount,
  isRocket,
  pricePerMg,
  ingredients,
  totalIngredientAmount,
  productUrl,
}: ProductCardProps) {
  const getRankBadge = () => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-400 to-amber-500 text-white';
    if (rank === 2) return 'bg-gradient-to-r from-gray-300 to-gray-400 text-white';
    if (rank === 3) return 'bg-gradient-to-r from-amber-600 to-amber-700 text-white';
    return 'bg-gray-100 text-gray-600';
  };

  const getScoreColor = () => {
    if (valueScore >= 80) return 'text-emerald-600';
    if (valueScore >= 50) return 'text-blue-600';
    if (valueScore >= 30) return 'text-amber-600';
    return 'text-gray-600';
  };

  const getScoreBar = () => {
    const maxScore = 100;
    const pct = Math.min((valueScore / maxScore) * 100, 100);
    if (valueScore >= 80) return { width: `${pct}%`, bg: 'bg-emerald-500' };
    if (valueScore >= 50) return { width: `${pct}%`, bg: 'bg-blue-500' };
    if (valueScore >= 30) return { width: `${pct}%`, bg: 'bg-amber-500' };
    return { width: `${pct}%`, bg: 'bg-gray-400' };
  };

  const scoreBar = getScoreBar();

  return (
    <div className={`
      bg-white rounded-xl border transition-all duration-200 hover:shadow-lg
      ${rank <= 3 ? 'border-emerald-200 shadow-md' : 'border-gray-200 shadow-sm'}
    `}>
      <div className="p-5">
        <div className="flex items-start gap-4">
          {/* 순위 뱃지 */}
          <div className={`
            flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg
            ${getRankBadge()}
          `}>
            {rank}
          </div>

          {/* 상품 정보 */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {isRocket && (
                <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 rounded">
                  🚀 로켓배송
                </span>
              )}
            </div>
            
            <h3 className="text-base font-semibold text-gray-900 truncate mb-2">
              {productName}
            </h3>

            {/* 성분 태그 */}
            <div className="flex flex-wrap gap-1 mb-3">
              {ingredients.map((ing, i) => (
                <span key={i} className="inline-flex items-center px-2 py-0.5 text-xs bg-emerald-50 text-emerald-700 rounded-full">
                  {ing.name} {ing.amount}mg ({ing.dailyValue}%)
                </span>
              ))}
            </div>

            {/* 가격 & 점수 */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <p className="text-xs text-gray-500">판매가</p>
                <p className="text-lg font-bold text-gray-900">
                  {productPrice.toLocaleString()}
                  <span className="text-sm font-normal text-gray-500">원</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">mg당 가격</p>
                <p className="text-lg font-bold text-emerald-600">
                  {pricePerMg === Infinity ? '-' : pricePerMg.toFixed(2)}
                  <span className="text-sm font-normal text-gray-500">원</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">리뷰</p>
                <p className="text-base font-semibold text-gray-800">
                  ⭐ {rating} <span className="text-xs text-gray-500">({ratingCount.toLocaleString()})</span>
                </p>
              </div>
            </div>

            {/* 가성비 스코어 바 */}
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-gray-600">가성비 스코어</span>
                <span className={`text-sm font-bold ${getScoreColor()}`}>
                  {valueScore.toFixed(1)}점
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-500 ${scoreBar.bg}`}
                  style={{ width: scoreBar.width }}
                />
              </div>
            </div>

            {/* 쿠팡에서 보기 버튼 */}
            {productUrl && productUrl !== '#' && (
              <div className="mt-4">
                <a
                  href={productUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors duration-200"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  쿠팡에서 보기
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
