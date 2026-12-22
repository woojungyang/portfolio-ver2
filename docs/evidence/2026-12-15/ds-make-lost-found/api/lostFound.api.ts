// @fe-proposed — 서버 EP 부재. mock 은 dev 빌드에서만 (운영은 실패를 실패로 — 모듈 CLAUDE.md §mock 폴백).

import { hskHttpClient, hskPath, requireData } from '../../../shared/api';
import type { ApiEnvelope, PageWire } from '../../../shared/api';
import { mockFallbackAllowed } from '../../../shared/env';
import type { LostItemListQueryRaw, LostItemRaw } from '../model/lostFound.raw';
import { mockLostItem, mockLostItemPage } from './__mock__/lostFound.mock';

export async function fetchLostItemsPage(
  hotelCode: string,
  query: LostItemListQueryRaw,
): Promise<PageWire<LostItemRaw>> {
  if (mockFallbackAllowed()) return mockLostItemPage(query);
  const res = await hskHttpClient.get<ApiEnvelope<PageWire<LostItemRaw>>>(
    hskPath(hotelCode, '/lost-items'),
    { params: query },
  );
  return requireData(res.data);
}

export async function fetchLostItem(hotelCode: string, id: string): Promise<LostItemRaw> {
  if (mockFallbackAllowed()) return mockLostItem(id);
  const res = await hskHttpClient.get<ApiEnvelope<LostItemRaw>>(
    hskPath(hotelCode, `/lost-items/${id}`),
  );
  return requireData(res.data);
}
