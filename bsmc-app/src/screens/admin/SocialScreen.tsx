import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function SocialScreen() {
  return (
    <DataListScreen
      title="السوشيال ميديا"
      section="social_posts"
      headerColor={Colors.info}
      icon="share-social-outline"
      columns={[
        { key: 'title', label: 'المنشور' },
        { key: 'platform', label: 'المنصة' },
        { key: 'date', label: 'التاريخ' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { published: Colors.success, draft: Colors.warning, scheduled: Colors.info } },
      ]}
      searchKeys={['title', 'platform']}
    />
  )
}
