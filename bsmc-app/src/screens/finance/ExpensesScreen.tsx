import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function ExpensesScreen() {
  return (
    <DataListScreen
      title="المصروفات"
      section="finance_expenses"
      headerColor={Colors.danger}
      icon="cash-outline"
      columns={[
        { key: 'title', label: 'البند' },
        { key: 'category', label: 'الفئة' },
        { key: 'amount', label: 'المبلغ' },
        { key: 'date', label: 'التاريخ' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { approved: Colors.success, pending: Colors.warning, rejected: Colors.danger } },
      ]}
      searchKeys={['title', 'category']}
    />
  )
}
