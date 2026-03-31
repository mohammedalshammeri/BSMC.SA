import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function WarningsScreen() {
  return (
    <DataListScreen
      title="الإنذارات"
      section="hr_warnings"
      headerColor={Colors.danger}
      icon="warning-outline"
      columns={[
        { key: 'employeeName', label: 'الموظف' },
        { key: 'type', label: 'النوع' },
        { key: 'reason', label: 'السبب' },
        { key: 'date', label: 'التاريخ' },
        { key: 'severity', label: 'الشدة', badge: true, badgeColors: { high: Colors.danger, medium: Colors.warning, low: Colors.info } },
      ]}
      searchKeys={['employeeName', 'reason']}
    />
  )
}
