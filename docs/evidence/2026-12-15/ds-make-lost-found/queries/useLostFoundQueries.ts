// read-only 화면 — 쓰기 뮤테이션 없음.

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usePagedListQuery } from '@dowhat/shared-hooks';

import { useAuthStore } from '../../../shared/store/authStore';
import type { LostFoundFilters, LostItem } from '../model/types';
import * as repo from '../repository/lostFound.repository';
import { useLfFilters, useLfPaging } from '../stores/lostFound.store';

const ROOT = ['hk', 'lost-found'] as const;

function conditionKey({ keyword, status, end, span }: LostFoundFilters, page: number): string {
  return JSON.stringify([keyword, status, end, span, page]);
}

export function useLostItemList() {
  const hotelCode = useAuthStore((s) => s.hotelCode);
  const filters = useLfFilters();
  const { page, setPage } = useLfPaging();
  // kit 반환형에 에러 플래그가 없다 — 실패한 조회 조건을 기억해 현재 조건과 일치할 때만 실패로 본다.
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const result = usePagedListQuery<LostFoundFilters, LostItem>({
    queryKey: [...ROOT, hotelCode, 'list'],
    controls: { page, filters, setPage },
    fetch: async (params) => {
      try {
        const data = await repo.list(hotelCode, params);
        setFailedKey(null);
        return data;
      } catch (e) {
        setFailedKey(conditionKey(params, params.page));
        throw e;
      }
    },
    enabled: !!hotelCode,
  });
  // 직전 데이터가 있으면(재조회 블립) 화면을 지우지 않는다.
  const isLoadingError =
    failedKey === conditionKey(filters, page) && !result.isFetching && result.items.length === 0;
  return { ...result, isLoadingError };
}

export function useLostItemDetail(id: string | null) {
  const hotelCode = useAuthStore((s) => s.hotelCode);
  return useQuery<LostItem>({
    queryKey: [...ROOT, hotelCode, 'detail', id],
    queryFn: () => repo.detail(hotelCode, id!),
    enabled: !!hotelCode && id != null,
    refetchOnWindowFocus: false,
  });
}
