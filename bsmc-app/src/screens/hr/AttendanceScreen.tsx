import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function AttendanceScreen() {
  return (
    <DataListScreen
      title="الحضور والانصراف"
      section="hr_attendance"
      headerColor={Colors.info}
      icon="time-outline"
      columns={[
        { key: 'employeeName', label: 'الموظف' },
        { key: 'date', label: 'التاريخ' },
        { key: 'checkIn', label: 'الحضور' },
        { key: 'checkOut', label: 'الانصراف' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { present: Colors.success, absent: Colors.danger, late: Colors.warning } },
      ]}
      searchKeys={['employeeName', 'date']}
    />
  )
}
