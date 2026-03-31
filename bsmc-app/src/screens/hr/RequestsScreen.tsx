import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function RequestsScreen() {
  return (
    <DataListScreen
      title="طلبات الموظفين"
      section="employee_requests"
      headerColor={Colors.moduleColors.tasks}
      icon="mail-open-outline"
      columns={[
        { key: 'employeeName', label: 'الموظف' },
        { key: 'type', label: 'نوع الطلب' },
        { key: 'date', label: 'التاريخ' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { approved: Colors.success, pending: Colors.warning, rejected: Colors.danger } },
      ]}
      searchKeys={['employeeName', 'type']}
    />
  )
}
