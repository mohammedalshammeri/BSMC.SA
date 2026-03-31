import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function CampaignsScreen() {
  return (
    <DataListScreen
      title="الحملات التسويقية"
      section="mkt_campaigns"
      headerColor={Colors.moduleColors.marketing}
      icon="megaphone-outline"
      columns={[
        { key: 'name', label: 'الحملة' },
        { key: 'platform', label: 'المنصة' },
        { key: 'budget', label: 'الميزانية' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { active: Colors.success, paused: Colors.warning, completed: Colors.info, draft: Colors.textMuted } },
      ]}
      searchKeys={['name', 'platform']}
    />
  )
}
