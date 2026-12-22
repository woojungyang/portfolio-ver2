// UI 상태만 (필터·페이지·선택). 서버데이터는 React Query 소유.

import { create, type StoreApi, type UseBoundStore } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import { createStoreContext } from '@dowhat/module-skeleton';

import { clampEnd, clampSpan } from '../../../shared/period';
import type { LostFoundFilters } from '../model/types';

export interface LostFoundUiState {
  /** 단일 객체 교체 — usePagedListQuery 가 ref 로 변화를 판정한다. */
  filters: LostFoundFilters;
  page: number;
  /** 상세 Drawer 대상 — null = 닫힘. */
  selectedId: string | null;
  /** 필터 변경 = 페이지 1 리셋. */
  patchFilters: (patch: Partial<LostFoundFilters>) => void;
  setPage: (page: number) => void;
  openItem: (id: string) => void;
  closeItem: () => void;
}

export type LostFoundStore = UseBoundStore<StoreApi<LostFoundUiState>>;

export function createLostFoundStore(): LostFoundStore {
  return create<LostFoundUiState>((set) => ({
    filters: { keyword: '', status: 'all', end: 0, span: 30 },
    page: 1,
    selectedId: null,
    patchFilters: (patch) =>
      set((s) => {
        const next = { ...s.filters, ...patch };
        return {
          filters: { ...next, end: clampEnd(next.end), span: clampSpan(next.span) },
          page: 1,
        };
      }),
    setPage: (page) => set({ page: Math.max(1, page) }),
    openItem: (selectedId) => set({ selectedId }),
    closeItem: () => set({ selectedId: null }),
  }));
}

const ctx = createStoreContext<LostFoundUiState>('HkLostFoundStore');
export const LostFoundStoreProvider = ctx.Provider;
export const useLostFoundStore = ctx.hook;

export const useLfFilters = () => useLostFoundStore((s) => s.filters);
export const useLfSelectedId = () => useLostFoundStore((s) => s.selectedId);
export const useLfPaging = () =>
  useLostFoundStore(useShallow((s) => ({ page: s.page, setPage: s.setPage })));
export const useLfActions = () =>
  useLostFoundStore(
    useShallow((s) => ({ patchFilters: s.patchFilters, openItem: s.openItem, closeItem: s.closeItem })),
  );
