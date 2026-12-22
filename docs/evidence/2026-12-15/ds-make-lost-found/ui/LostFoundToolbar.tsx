import { DataFilter, TotalCount, type DataFilterField } from '@dowhat/design-system';
import { useTranslation } from '@dowhat/shared-i18n';

import { commitPeriodChange, periodField, periodFilterValue, rangeIsoDates } from '../../../shared/period';
import { STATUS_ORDER } from '../model/lostFound.model';
import type { LostFoundFilters } from '../model/types';
import { useLfActions, useLfFilters } from '../stores/lostFound.store';

export function LostFoundToolbar({ total }: { total: number }) {
  const { t } = useTranslation('hk-lost-found');
  const { keyword, status, end, span } = useLfFilters();
  const { patchFilters } = useLfActions();

  const fields: DataFilterField[] = [
    { type: 'search', name: 'keyword', placeholder: t('label.search_placeholder') },
    periodField(t),
    {
      type: 'select',
      name: 'status',
      label: t('label.storage_status'),
      placeholder: t('label.storage_status'),
      options: STATUS_ORDER.map((s) => ({ value: s, label: t(`status.${s}`) })),
      allowAll: { label: t('label.status_all') },
    },
  ];

  const handleChange = (next: Record<string, unknown>) => {
    const nKeyword = String(next.keyword ?? '');
    if (nKeyword !== keyword) patchFilters({ keyword: nKeyword });

    const nStatus = (typeof next.status === 'string' ? next.status : 'all') as LostFoundFilters['status'];
    if (nStatus !== status) patchFilters({ status: nStatus });

    commitPeriodChange(next.period, { end, span }, (e, s) => patchFilters({ end: e, span: s }));
  };

  return (
    <DataFilter
      bordered={false}
      title={<TotalCount count={total} prefix={t('title.lost_found_list')} />}
      filters={fields}
      value={{
        keyword,
        period: periodFilterValue(rangeIsoDates(end, span, new Date())),
        status: status === 'all' ? undefined : status,
      }}
      onChange={handleChange}
    />
  );
}
