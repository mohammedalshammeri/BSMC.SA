import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function UsersScreen() {
  return (
    <DataListScreen
      title="المستخدمين"
      section="users"
      headerColor={Colors.danger}
      icon="people-circle-outline"
      columns={[
        { key: 'name', label: 'الاسم' },
        { key: 'username', label: 'اسم المستخدم' },
        {
          key: 'role', label: 'الدور', badge: true,
          badgeColors: {
            superadmin: Colors.danger, admin: Colors.warning,
            manager: Colors.info, employee: Colors.success,
          },
        },
      ]}
      searchKeys={['name', 'username', 'role']}
    />
  )
}
