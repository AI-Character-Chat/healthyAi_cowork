export interface ProductScore {
  productId: string;
  productName: string;
  productPrice: number;
  productImage: string;
  productUrl: string;
  categoryName: string;
  isRocket: boolean;
  rating: number;
  ratingCount: number;
  
  // 성분 데이터
  ingredients: IngredientInfo[];
  totalIngredientAmount: number; // mg
  
  // 스코어
  valueScore: number;        // 가성비 점수
  reviewWeight: number;       // 리뷰 가중치
  pricePerMg: number;        // mg당 가격
  rank: number;
}

export interface IngredientInfo {
  name: string;
  amount: number;    // mg
  dailyValue: number; // 일일권장량 대비 %
}

/**
 * 가성비 스코어 계산
 * Score = (핵심 성분 총 함량 / 현재 판매가) × 리뷰 가중치
 */
export function calculateValueScore(
  totalIngredientMg: number,
  price: number,
  rating: number,
  ratingCount: number
): number {
  if (price <= 0) return 0;
  
  // 리뷰 가중치: 평점(0~5) 을 0.5~1.5 범위로 정규화
  // 리뷰 수가 많을수록 신뢰도 보너스
  const ratingNorm = 0.5 + (rating / 5);
  const countBonus = Math.min(Math.log10(Math.max(ratingCount, 1)) / 4, 0.3);
  const reviewWeight = ratingNorm + countBonus;
  
  // 성분 함량 / 가격 * 리뷰 가중치
  const rawScore = (totalIngredientMg / price) * reviewWeight;
  
  // 100점 만점으로 스케일링 (raw score를 적절히 변환)
  return Math.round(rawScore * 10000) / 100;
}

/**
 * 상품 목록에 대해 순위를 매기고 정렬
 */
export function rankProducts(products: ProductScore[]): ProductScore[] {
  // 가성비 점수 계산
  const scored = products.map(p => ({
    ...p,
    reviewWeight: 0.5 + (p.rating / 5) + Math.min(Math.log10(Math.max(p.ratingCount, 1)) / 4, 0.3),
    pricePerMg: p.totalIngredientAmount > 0 ? p.productPrice / p.totalIngredientAmount : Infinity,
    valueScore: calculateValueScore(
      p.totalIngredientAmount,
      p.productPrice,
      p.rating,
      p.ratingCount
    ),
  }));
  
  // 점수 내림차순 정렬
  scored.sort((a, b) => b.valueScore - a.valueScore);
  
  // 순위 부여
  return scored.map((p, i) => ({ ...p, rank: i + 1 }));
}
