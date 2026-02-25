'use client';

import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';

interface ChartProduct {
  rank: number;
  productName: string;
  productPrice: number;
  valueScore: number;
  rating: number;
  ratingCount: number;
  pricePerMg: number;
  totalIngredientAmount: number;
}

interface ComparisonChartProps {
  products: ChartProduct[];
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'];

// 제품명 축약
function shortName(name: string): string {
  // 브랜드명만 추출 (첫 단어)
  const parts = name.split(' ');
  if (parts.length <= 2) return name;
  return parts.slice(0, 2).join(' ');
}

// 커스텀 툴팁
function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200 text-sm">
      <p className="font-semibold text-gray-800 mb-1">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: entry.color }} className="flex justify-between gap-4">
          <span>{entry.name}:</span>
          <span className="font-medium">
            {entry.name.includes('가격') ? `${entry.value.toLocaleString()}원` : entry.value.toLocaleString()}
          </span>
        </p>
      ))}
    </div>
  );
}

export default function ComparisonChart({ products }: ComparisonChartProps) {
  // 가격 비교 데이터
  const priceData = useMemo(() => 
    products.slice(0, 6).map(p => ({
      name: shortName(p.productName),
      '판매가': p.productPrice,
      'mg당 가격': Math.round(p.pricePerMg * 100) / 100,
    })),
    [products]
  );

  // 가성비 스코어 비교 데이터
  const scoreData = useMemo(() =>
    products.slice(0, 6).map(p => ({
      name: shortName(p.productName),
      '가성비 점수': Math.round(p.valueScore * 10) / 10,
      '리뷰 평점(x20)': p.rating * 20,
    })),
    [products]
  );

  // 레이더 차트 데이터 (상위 3개 비교)
  const radarData = useMemo(() => {
    const top3 = products.slice(0, 3);
    if (top3.length === 0) return [];
    
    // 정규화 기준값
    const maxPrice = Math.max(...top3.map(p => p.productPrice));
    const maxScore = Math.max(...top3.map(p => p.valueScore));
    const maxIngredient = Math.max(...top3.map(p => p.totalIngredientAmount));
    const maxRatingCount = Math.max(...top3.map(p => p.ratingCount));

    return [
      {
        metric: '가성비',
        ...Object.fromEntries(top3.map((p, i) => [shortName(p.productName), Math.round(p.valueScore / (maxScore || 1) * 100)])),
      },
      {
        metric: '가격 경쟁력',
        ...Object.fromEntries(top3.map((p, i) => [shortName(p.productName), Math.round((1 - p.productPrice / (maxPrice || 1)) * 100)])),
      },
      {
        metric: '성분 함량',
        ...Object.fromEntries(top3.map((p, i) => [shortName(p.productName), Math.round(p.totalIngredientAmount / (maxIngredient || 1) * 100)])),
      },
      {
        metric: '리뷰 평점',
        ...Object.fromEntries(top3.map((p, i) => [shortName(p.productName), Math.round(p.rating / 5 * 100)])),
      },
      {
        metric: '리뷰 수',
        ...Object.fromEntries(top3.map((p, i) => [shortName(p.productName), Math.round(p.ratingCount / (maxRatingCount || 1) * 100)])),
      },
    ];
  }, [products]);

  if (products.length === 0) return null;

  return (
    <div className="space-y-8">
      {/* 가격 비교 바 차트 */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">💰 가격 비교</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={priceData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="판매가" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 가성비 스코어 비교 */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">📊 가성비 스코어 비교</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={scoreData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="가성비 점수" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="리뷰 평점(x20)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 상위 3개 레이더 차트 */}
      {radarData.length > 0 && products.length >= 3 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">🏆 TOP 3 종합 비교</h3>
          <ResponsiveContainer width="100%" height={350}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
              {products.slice(0, 3).map((p, i) => (
                <Radar
                  key={p.rank}
                  name={shortName(p.productName)}
                  dataKey={shortName(p.productName)}
                  stroke={COLORS[i]}
                  fill={COLORS[i]}
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
              ))}
              <Legend />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
