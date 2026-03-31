import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function LoansScreen() {
  return (
    <DataListScreen
      title="القروض والسلف"
      section="hr_loans"
      headerColor={Colors.danger}
      icon="card-outline"
      columns={[
        { key: 'employeeName', label: 'الموظف' },
        { key: 'amount', label: 'المبلغ' },
        { key: 'type', label: 'النوع' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { approved: Colors.success, pending: Colors.warning, paid: Colors.info, rejected: Colors.danger } },
      ]}
      searchKeys={['employeeName', 'type']}
    />
  )
}
