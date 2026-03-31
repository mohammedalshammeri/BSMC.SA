import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function RecurringScreen() {
  return (
    <DataListScreen
      title="الفواتير الدورية"
      section="finance_recurring_invoices"
      headerColor={Colors.warning}
      icon="repeat-outline"
      columns={[
        { key: 'title', label: 'العنوان' },
        { key: 'client', label: 'العميل' },
        { key: 'amount', label: 'المبلغ' },
        { key: 'frequency', label: 'التكرار' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { active: Colors.success, paused: Colors.warning, cancelled: Colors.danger } },
      ]}
      searchKeys={['title', 'client']}
    />
  )
}
