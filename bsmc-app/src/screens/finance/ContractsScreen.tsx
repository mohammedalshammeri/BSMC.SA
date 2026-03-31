import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function ContractsScreen() {
  return (
    <DataListScreen
      title="العقود"
      section="finance_contracts"
      headerColor={Colors.moduleColors.finance}
      icon="reader-outline"
      columns={[
        { key: 'title', label: 'العقد' },
        { key: 'client', label: 'العميل' },
        { key: 'amount', label: 'القيمة' },
        { key: 'startDate', label: 'البداية' },
        { key: 'endDate', label: 'النهاية' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { active: Colors.success, expired: Colors.danger, draft: Colors.warning } },
      ]}
      searchKeys={['title', 'client']}
    />
  )
}
