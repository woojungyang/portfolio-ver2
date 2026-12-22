import { describe, expect, it } from 'vitest';

import { STATUS_ORDER, STATUS_TO_WIRE, toLostItem } from '../lostFound.model';
import type { LostItemRaw } from '../lostFound.raw';

const raw: LostItemRaw = {
  lost_item_id: '1',
  found_date: '2026-12-01',
  item_name: 'Umbrella',
  found_place: 'Lobby',
  room_no: '',
  storage_location: null,
  status: 'RETURNED',
};

describe('lostFound.model', () => {
  it('maps wire to domain and normalizes empty values to null', () => {
    expect(toLostItem(raw)).toMatchObject({ status: 'returned', roomNo: null, storageLocation: null });
  });

  it('round-trips every status', () => {
    for (const s of STATUS_ORDER) {
      expect(toLostItem({ ...raw, status: STATUS_TO_WIRE[s] }).status).toBe(s);
    }
  });
});
