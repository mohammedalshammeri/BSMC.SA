import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function EmailTemplatesScreen() {
  return (
    <DataListScreen
      title="قوالب البريد الإلكتروني"
      section="crm_email_templates"
      headerColor={Colors.info}
      icon="mail-outline"
      columns={[
        { key: 'name', label: 'القالب' },
        { key: 'subject', label: 'الموضوع' },
        { key: 'category', label: 'الفئة' },
      ]}
      searchKeys={['name', 'subject']}
    />
  )
}
