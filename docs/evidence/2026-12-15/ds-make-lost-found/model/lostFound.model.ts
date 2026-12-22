import type { StatusTone } from '@dowhat/shared-domain';

import type { LostItemRaw, LostItemStatusWire } from './lostFound.raw';
import type { LostItem, LostItemStatus } from './types';

export const STATUS_ORDER: LostItemStatus[] = ['stored', 'returned', 'disposed'];

/** 상태 칩 색 단일 출처 (목록 셀). */
export const STATUS_TONE: Record<LostItemStatus, StatusTone> = {
  stored: 'info',
  returned: 'success',
  disposed: 'neutral',
};

const STATUS_FROM_WIRE: Record<LostItemStatusWire, LostItemStatus> = {
  STORED: 'stored',
  RETURNED: 'returned',
  DISPOSED: 'disposed',
};

export const STATUS_TO_WIRE: Record<LostItemStatus, LostItemStatusWire> = {
  stored: 'STORED',
  returned: 'RETURNED',
  disposed: 'DISPOSED',
};

export function toLostItem(raw: LostItemRaw): LostItem {
  return {
    id: raw.lost_item_id,
    foundDate: raw.found_date,
    itemName: raw.item_name,
    foundPlace: raw.found_place,
    roomNo: raw.room_no || null,
    storageLocation: raw.storage_location || null,
    status: STATUS_FROM_WIRE[raw.status],
  };
}
