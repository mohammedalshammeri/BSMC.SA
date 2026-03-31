import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function ReposHomeScreen() {
  return (
    <DataListScreen
      title="المستودعات"
      section="repos"
      headerColor={Colors.moduleColors.tech}
      icon="git-branch-outline"
      columns={[
        { key: 'name', label: 'المستودع' },
        { key: 'language', label: 'اللغة' },
        { key: 'description', label: 'الوصف' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { active: Colors.success, archived: Colors.textMuted } },
      ]}
      searchKeys={['name', 'language']}
    />
  )
}
