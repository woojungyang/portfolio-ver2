import { DataList, EmptyState } from '@dowhat/design-system';
import { formatDate } from '@dowhat/shared-format';
import { useTranslation } from '@dowhat/shared-i18n';
import { ViewDrawer } from '@dowhat/shared-ui/drawer-kit';

import { EM_DASH } from '../../../shared/period';
import { useLostItemDetail } from '../queries/useLostFoundQueries';
import { useLfActions, useLfSelectedId } from '../stores/lostFound.store';

/** 읽기 전용 상세 — 목록 행이 아니라 단건 조회로 채운다. */
export function LostItemDrawer() {
  const { t } = useTranslation('hk-lost-found');
  const selectedId = useLfSelectedId();
  const { closeItem } = useLfActions();
  const { data, isLoadingError } = useLostItemDetail(selectedId);

  return (
    <ViewDrawer
      open={selectedId != null}
      onClose={closeItem}
      title={data?.itemName ?? t('title.lost_item_detail')}
      size="md"
      closeAria={t('aria.close')}
    >
      {isLoadingError ? (
        <EmptyState size="sm" title={t('message.load_failed')} description={t('message.load_failed_desc')} />
      ) : !data ? (
        <EmptyState size="sm" title={t('message.loading')} />
      ) : (
        <DataList
          variant="framed"
          orientation="horizontal"
          size="sm"
          items={[
            { key: 'status', label: t('label.status'), value: t(`status.${data.status}`) },
            { key: 'date', label: t('label.found_date'), value: formatDate(data.foundDate) },
            { key: 'name', label: t('label.item_name'), value: data.itemName },
            { key: 'place', label: t('label.found_place'), value: data.foundPlace },
            { key: 'room', label: t('label.room_no'), value: data.roomNo ?? EM_DASH },
            { key: 'storage', label: t('label.storage_location'), value: data.storageLocation ?? EM_DASH },
          ]}
        />
      )}
    </ViewDrawer>
  );
}
