import { PresetService } from './types';

export const PRESET_SERVICES: PresetService[] = [
  { id: 'preset-youtube', name: '유튜브 프리미엄', defaultAmount: 14900, category: 'OTT/엔터', iconKey: 'youtube', color: '#FF0000' },
  { id: 'preset-netflix', name: '넷플릭스 (스탠다드)', defaultAmount: 13500, category: 'OTT/엔터', iconKey: 'netflix', color: '#E50914' },
  { id: 'preset-disney', name: '디즈니 플러스', defaultAmount: 9900, category: 'OTT/엔터', iconKey: 'disney', color: '#113CCF' },
  { id: 'preset-tving', name: '티빙 (스탠다드)', defaultAmount: 13500, category: 'OTT/엔터', iconKey: 'tving', color: '#FF153C' },
  { id: 'preset-spotify', name: '스포티파이 (개인)', defaultAmount: 10900, category: '음악/도서', iconKey: 'spotify', color: '#1DB954' },
  { id: 'preset-melon', name: '멜론 스트리밍', defaultAmount: 7900, category: '음악/도서', iconKey: 'melon', color: '#00CD3C' },
  { id: 'preset-coupang', name: '쿠팡 와우 멤버십', defaultAmount: 7890, category: '기타', iconKey: 'coupang', color: '#0074E9' },
  { id: 'preset-naver', name: '네이버 플러스 멤버십', defaultAmount: 4900, category: '기타', iconKey: 'naver', color: '#03C75A' },
];