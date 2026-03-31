import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function InvoicesScreen() {
  return (
    <DataListScreen
      title="الفواتير"
      section="finance_invoices"
      headerColor={Colors.success}
      icon="receipt-outline"
      columns={[
        { key: 'invoiceNumber', label: 'رقم الفاتورة' },
        { key: 'client', label: 'العميل' },
        { key: 'amount', label: 'المبلغ' },
        { key: 'dueDate', label: 'تاريخ الاستحقاق' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { paid: Colors.success, pending: Colors.warning, overdue: Colors.danger, draft: Colors.info, 'مدفوع': Colors.success } },
      ]}
      searchKeys={['invoiceNumber', 'client']}
    />
  )
}
