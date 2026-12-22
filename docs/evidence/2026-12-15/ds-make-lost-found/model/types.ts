export type LostItemStatus = 'stored' | 'returned' | 'disposed';

export interface LostItem {
  id: string;
  foundDate: string;
  itemName: string;
  foundPlace: string;
  roomNo: string | null;
  storageLocation: string | null;
  status: LostItemStatus;
}

export interface LostFoundFilters {
  keyword: string;
  status: LostItemStatus | 'all';
  /** 종료일 offset (0=오늘 · 음수=과거) — `shared/period` 축. */
  end: number;
  /** 조회 일수 (≥1). */
  span: number;
}
