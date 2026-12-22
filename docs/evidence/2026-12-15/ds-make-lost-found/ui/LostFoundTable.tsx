import { DataTable, EmptyState, Text, type DataTableColumn } from '@dowhat/design-system';
import { formatDate } from '@dowhat/shared-format';
import { useTranslation } from '@dowhat/shared-i18n';
import { StatusCell } from '@dowhat/shared-ui/table-cell';

import { MaybeText } from '../../../shared/ui/MaybeText';
import type { T } from '../../../shared/period';
import { STATUS_TONE } from '../model/lostFound.model';
import type { LostItem } from '../model/types';
import { useLfActions } from '../stores/lostFound.store';

// 상태가 맨 앞 = 루트 CLAUDE.md §리스트 테이블 컬럼 순서.
function buildLostFoundColumns(t: T): DataTableColumn<LostItem>[] {
  return [
    {
      label: t('label.status'),
      width: 100,
      render: (r) => <StatusCell label={t(`status.${r.status}`)} tone={STATUS_TONE[r.status]} />,
    },
    {
      label: t('label.found_date'),
      width: 120,
      render: (r) => <Text variant="body">{formatDate(r.foundDate)}</Text>,
    },
    {
      label: t('label.item_name'),
      render: (r) => (
        <Text variant="body" truncate title={r.itemName}>
          {r.itemName}
        </Text>
      ),
    },
    {
      label: t('label.found_place'),
      width: 180,
      render: (r) => <Text variant="body">{r.foundPlace}</Text>,
    },
    { label: t('label.room_no'), width: 100, render: (r) => <MaybeText value={r.roomNo} /> },
    {
      label: t('label.storage_location'),
      width: 180,
      render: (r) => <MaybeText value={r.storageLocation} />,
    },
  ];
}

export interface LostFoundTableProps {
  rows: LostItem[];
  loading: boolean;
  pagination: { page: number; pageSize: number; total: number };
  onPageChange: (page: number) => void;
}

export function LostFoundTable({ rows, loading, pagination, onPageChange }: LostFoundTableProps) {
  const { t } = useTranslation('hk-lost-found');
  const { openItem } = useLfActions();

  return (
    <DataTable<LostItem>
      size="sm"
      list={rows}
      columns={buildLostFoundColumns(t)}
      rowKey="id"
      loading={loading}
      stickyHeader
      rowClick={(r) => openItem(r.id)}
      pagination={pagination}
      onPageChange={onPageChange}
      empty={{ content: <EmptyState size="md" title={t('message.empty')} /> }}
    />
  );
}
