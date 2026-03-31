import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function ApplicationsScreen() {
  return (
    <DataListScreen
      title="الطلبات"
      section="applications"
      headerColor={Colors.warning}
      icon="mail-outline"
      showBack={false}
      columns={[
        { key: 'name', label: 'الاسم' },
        { key: 'email', label: 'البريد' },
        { key: 'position', label: 'الوظيفة' },
        {
          key: 'status', label: 'الحالة', badge: true,
          badgeColors: { new: Colors.info, 'جديد': Colors.info, reviewed: Colors.warning, accepted: Colors.success, rejected: Colors.danger },
        },
      ]}
      searchKeys={['name', 'email', 'position']}
    />
  )
}
