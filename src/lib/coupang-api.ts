import CryptoJS from 'crypto-js';

interface CoupangConfig {
  accessKey: string;
  secretKey: string;
}

interface CoupangProduct {
  productId: string;
  productName: string;
  productPrice: number;
  productImage: string;
  productUrl: string;
  categoryName: string;
  isRocket: boolean;
  rating: number;
  ratingCount: number;
  isOutOfStock: boolean;
}

interface SearchResponse {
  rCode: string;
  rMessage: string;
  data: {
    productData: CoupangProduct[];
  };
}

// HMAC 서명 생성 (쿠팡 파트너스 API 공식 스펙)
function generateHmac(
  method: string,
  url: string,
  secretKey: string,
  accessKey: string
): string {
  const parts = url.split(/\?/);
  const path = parts[0];
  const query = parts.length > 1 ? parts[1] : '';
  
  const datetime = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  
  const message = datetime + method + path + query;
  const signature = CryptoJS.HmacSHA256(message, secretKey).toString(CryptoJS.enc.Hex);
  
  return `CEA algorithm=HmacSHA256, access-key=${accessKey}, signed-date=${datetime}, signature=${signature}`;
}

export class CoupangAPI {
  private config: CoupangConfig;
  private baseUrl = 'https://api-gateway.coupang.com';

  constructor() {
    this.config = {
      accessKey: process.env.COUPANG_ACCESS_KEY || '',
      secretKey: process.env.COUPANG_SECRET_KEY || '',
    };
  }

  // 상품 검색 API (시간당 10회 제한 주의!)
  async searchProducts(keyword: string, limit: number = 10): Promise<CoupangProduct[]> {
    const path = '/v2/providers/affiliate_open_api/apis/openapi/products/search';
    const query = `keyword=${encodeURIComponent(keyword)}&limit=${limit}`;
    const url = `${path}?${query}`;
    
    const authorization = generateHmac('GET', url, this.config.secretKey, this.config.accessKey);
    
    try {
      const response = await fetch(`${this.baseUrl}${url}`, {
        method: 'GET',
        headers: {
          'Authorization': authorization,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Coupang API Error: ${response.status}`);
      }

      const data: SearchResponse = await response.json();
      return data.data?.productData || [];
    } catch (error) {
      console.error('Coupang API search error:', error);
      return [];
    }
  }

  // 딥링크 생성 API
  async createDeepLink(urls: string[]): Promise<string[]> {
    const path = '/v2/providers/affiliate_open_api/apis/openapi/deeplink';
    const authorization = generateHmac('POST', path, this.config.secretKey, this.config.accessKey);
    
    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method: 'POST',
        headers: {
          'Authorization': authorization,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          coupangUrls: urls,
          subId: 'healthvaluefinder',
        }),
      });

      if (!response.ok) {
        throw new Error(`Coupang DeepLink Error: ${response.status}`);
      }

      const data = await response.json();
      return data.data || [];
    } catch (error) {
      console.error('Coupang DeepLink error:', error);
      return [];
    }
  }
}

export type { CoupangProduct };
