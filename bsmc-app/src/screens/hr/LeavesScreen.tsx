import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function LeavesScreen() {
  return (
    <DataListScreen
      title="الإجازات"
      section="hr_leaves"
      headerColor={Colors.success}
      icon="calendar-outline"
      columns={[
        { key: 'employeeName', label: 'الموظف' },
        { key: 'type', label: 'النوع' },
        { key: 'startDate', label: 'من' },
        { key: 'endDate', label: 'إلى' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { approved: Colors.success, pending: Colors.warning, rejected: Colors.danger, 'مقبول': Colors.success, 'معلق': Colors.warning } },
      ]}
      searchKeys={['employeeName', 'type']}
    />
  )
}
