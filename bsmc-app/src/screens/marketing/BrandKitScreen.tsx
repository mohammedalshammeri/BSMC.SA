import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function BrandKitScreen() {
  return (
    <DataListScreen
      title="ملف العلامة التجارية"
      section="mkt_brandkit"
      headerColor={Colors.accent}
      icon="color-palette-outline"
      columns={[
        { key: 'name', label: 'العنصر' },
        { key: 'type', label: 'النوع' },
        { key: 'category', label: 'الفئة' },
      ]}
      searchKeys={['name', 'type']}
    />
  )
}
