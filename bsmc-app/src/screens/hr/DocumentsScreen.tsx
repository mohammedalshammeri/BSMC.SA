import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function DocumentsScreen() {
  return (
    <DataListScreen
      title="المستندات"
      section="hr_documents"
      headerColor={Colors.primary}
      icon="document-text-outline"
      columns={[
        { key: 'title', label: 'المستند' },
        { key: 'employeeName', label: 'الموظف' },
        { key: 'type', label: 'النوع' },
        { key: 'expiryDate', label: 'تاريخ الانتهاء' },
      ]}
      searchKeys={['title', 'employeeName', 'type']}
    />
  )
}
