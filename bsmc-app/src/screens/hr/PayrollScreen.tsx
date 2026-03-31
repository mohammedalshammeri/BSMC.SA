import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function PayrollScreen() {
  return (
    <DataListScreen
      title="الرواتب"
      section="hr_payroll"
      headerColor={Colors.moduleColors.finance}
      icon="cash-outline"
      columns={[
        { key: 'employeeName', label: 'الموظف' },
        { key: 'month', label: 'الشهر' },
        { key: 'basicSalary', label: 'الراتب الأساسي' },
        { key: 'netSalary', label: 'صافي الراتب' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { paid: Colors.success, pending: Colors.warning, 'مدفوع': Colors.success } },
      ]}
      searchKeys={['employeeName', 'month']}
    />
  )
}
