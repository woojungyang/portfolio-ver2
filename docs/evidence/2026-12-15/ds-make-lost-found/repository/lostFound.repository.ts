import { readList, readTotal } from '../../../shared/api';
import { rangeIsoDates } from '../../../shared/period';
import { fetchLostItem, fetchLostItemsPage } from '../api/lostFound.api';
import { STATUS_TO_WIRE, toLostItem } from '../model/lostFound.model';
import type { LostFoundFilters, LostItem } from '../model/types';

export async function list(
  hotelCode: string,
  { page, size, keyword, status, end, span }: LostFoundFilters & { page: number; size: number },
): Promise<{ items: LostItem[]; total: number }> {
  const dates = rangeIsoDates(end, span, new Date());
  const data = await fetchLostItemsPage(hotelCode, {
    page,
    size,
    date_from: dates[0] ?? '',
    date_to: dates[dates.length - 1] ?? '',
    status: status === 'all' ? undefined : STATUS_TO_WIRE[status],
    keyword: keyword.trim() || undefined,
  });
  return { items: readList(data).map(toLostItem), total: readTotal(data) };
}

export async function detail(hotelCode: string, id: string): Promise<LostItem> {
  return toLostItem(await fetchLostItem(hotelCode, id));
}
