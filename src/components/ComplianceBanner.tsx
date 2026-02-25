'use client';

export default function ComplianceBanner() {
  return (
    <div className="w-full bg-gray-50 border-t border-gray-200 py-4 px-4">
      <div className="max-w-4xl mx-auto text-center">
        <p className="text-sm text-gray-600 font-medium leading-relaxed"
           style={{ color: '#6b7280', fontSize: '13px' }}>
          이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.
        </p>
        <p className="text-xs text-gray-400 mt-2">
          본 서비스는 건강기능식품의 효능을 보장하지 않으며, 제품 선택 시 전문가 상담을 권장합니다.
        </p>
      </div>
    </div>
  );
}
