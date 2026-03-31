import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function OnboardingScreen() {
  return (
    <DataListScreen
      title="التوظيف والإنضمام"
      section="hr_onboarding"
      headerColor={Colors.accent}
      icon="person-add-outline"
      columns={[
        { key: 'name', label: 'الموظف' },
        { key: 'position', label: 'المنصب' },
        { key: 'startDate', label: 'تاريخ البدء' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { completed: Colors.success, 'in-progress': Colors.warning, pending: Colors.info } },
      ]}
      searchKeys={['name', 'position']}
    />
  )
}
