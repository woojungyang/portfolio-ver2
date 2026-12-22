import { useState } from 'react';
import { EmptyState, ListPageTemplate, PagePanel } from '@dowhat/design-system';
import { useTranslation } from '@dowhat/shared-i18n';

import { useLostItemList } from '../queries/useLostFoundQueries';
import { createLostFoundStore, LostFoundStoreProvider } from '../stores/lostFound.store';
import { LostFoundTable } from '../ui/LostFoundTable';
import { LostFoundToolbar } from '../ui/LostFoundToolbar';
import { LostItemDrawer } from '../ui/LostItemDrawer';

export default function LostFoundPage() {
  const [store] = useState(createLostFoundStore);
  return (
    <LostFoundStoreProvider store={store}>
      <LostFoundBody />
    </LostFoundStoreProvider>
  );
}

function LostFoundBody() {
  const { t } = useTranslation('hk-lost-found');
  const { items, total, isLoading, isLoadingError, pagination, onPageChange } = useLostItemList();

  return (
    <ListPageTemplate>
      <PagePanel header={<LostFoundToolbar total={total} />}>
        {isLoadingError ? (
          <EmptyState size="lg" title={t('message.load_failed')} description={t('message.load_failed_desc')} />
        ) : (
          <LostFoundTable
            rows={items}
            loading={isLoading}
            pagination={pagination}
            onPageChange={onPageChange}
          />
        )}
      </PagePanel>

      <LostItemDrawer />
    </ListPageTemplate>
  );
}
