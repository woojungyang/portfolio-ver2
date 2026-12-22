// @fe-proposed pending server confirmation — 분실물 서버 스펙 부재 (docs/conventions/mock-first-contract.md).
// 제안 EP: GET /hsk/v1/hotels/{hotel_code}/lost-items?page&size&date_from&date_to&status&keyword (페이지 봉투)
//          GET /hsk/v1/hotels/{hotel_code}/lost-items/{lost_item_id} (단건)

export type LostItemStatusWire = 'STORED' | 'RETURNED' | 'DISPOSED';

export interface LostItemRaw {
  // ASSUMPTION: BIGINT 문자열 계약.
  lost_item_id: string;
  /** 습득일 YYYY-MM-DD. */
  found_date: string;
  item_name: string;
  found_place: string;
  // ASSUMPTION: 공용부 습득은 객실 없음.
  room_no: string | null;
  // ASSUMPTION: 반환·폐기 후에는 비어 있을 수 있음.
  storage_location: string | null;
  status: LostItemStatusWire;
}

export interface LostItemListQueryRaw {
  page: number;
  size: number;
  date_from: string;
  date_to: string;
  status?: LostItemStatusWire;
  // ASSUMPTION: 물품명·습득 장소·객실·보관 위치 부분일치.
  keyword?: string;
}
