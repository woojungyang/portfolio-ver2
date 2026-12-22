// dev 전용 mock — 계약 raw(`lostFound.raw.ts`)와 1:1. 서버 EP 도착 시 이 폴더와 api 분기를 삭제.

import { toIsoDate } from '@dowhat/shared-format';

import type { PageWire } from '../../../../shared/api';
import type { LostItemListQueryRaw, LostItemRaw, LostItemStatusWire } from '../../model/lostFound.raw';

type Seed = [daysAgo: number, name: string, place: string, room: string | null, storage: string | null, status: LostItemStatusWire];

const SEEDS: Seed[] = [
  [0, 'Black wallet', 'Guest room', '1204', 'Front desk safe', 'STORED'],
  [1, 'Phone charger', 'Guest room', '807', 'Cabinet A-2', 'STORED'],
  [2, 'Umbrella', 'Lobby', null, 'Cabinet B-1', 'STORED'],
  [4, 'Child jacket', 'Restaurant', null, null, 'RETURNED'],
  [6, 'Sunglasses', 'Pool', null, 'Cabinet A-1', 'STORED'],
  [9, 'Laptop sleeve', 'Guest room', '1502', null, 'RETURNED'],
  [15, 'Toiletry bag', 'Guest room', '611', null, 'DISPOSED'],
  [24, 'Wrist watch', 'Fitness center', null, 'Front desk safe', 'STORED'],
];

function rows(): LostItemRaw[] {
  return SEEDS.map(([daysAgo, name, place, room, storage, status], i) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return {
      lost_item_id: String(i + 1),
      found_date: toIsoDate(d),
      item_name: name,
      found_place: place,
      room_no: room,
      storage_location: storage,
      status,
    };
  });
}

export function mockLostItemPage(q: LostItemListQueryRaw): PageWire<LostItemRaw> {
  const kw = q.keyword?.toLowerCase() ?? '';
  const matched = rows().filter(
    (r) =>
      r.found_date >= q.date_from &&
      r.found_date <= q.date_to &&
      (!q.status || r.status === q.status) &&
      [r.item_name, r.found_place, r.room_no, r.storage_location].some((v) => (v ?? '').toLowerCase().includes(kw)),
  );
  return {
    list: matched.slice((q.page - 1) * q.size, q.page * q.size),
    page: q.page,
    total_count: matched.length,
    total_page: Math.ceil(matched.length / q.size),
  };
}

export function mockLostItem(id: string): LostItemRaw {
  const found = rows().find((r) => r.lost_item_id === id);
  if (!found) throw new Error(`lost item ${id} not found`);
  return found;
}
