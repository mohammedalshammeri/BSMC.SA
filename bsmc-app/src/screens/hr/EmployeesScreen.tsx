import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function EmployeesScreen() {
  return (
    <DataListScreen
      title="الموظفين"
      section="hr_employees"
      headerColor={Colors.moduleColors.hr}
      icon="people-outline"
      columns={[
        { key: 'name', label: 'الاسم' },
        { key: 'position', label: 'المنصب' },
        { key: 'department', label: 'القسم' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { active: Colors.success, 'نشط': Colors.success, inactive: Colors.danger } },
      ]}
      searchKeys={['name', 'position', 'department']}
    />
  )
}
