import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function QuotesScreen() {
  return (
    <DataListScreen
      title="عروض الأسعار"
      section="finance_quotes"
      headerColor={Colors.info}
      icon="document-text-outline"
      columns={[
        { key: 'title', label: 'العنوان' },
        { key: 'client', label: 'العميل' },
        { key: 'amount', label: 'المبلغ' },
        { key: 'date', label: 'التاريخ' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { sent: Colors.info, accepted: Colors.success, rejected: Colors.danger, draft: Colors.warning } },
      ]}
      searchKeys={['title', 'client']}
    />
  )
}
