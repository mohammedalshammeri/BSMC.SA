import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import FinanceHomeScreen from '../../screens/finance/FinanceHomeScreen'
import QuotesScreen from '../../screens/finance/QuotesScreen'
import ContractsScreen from '../../screens/finance/ContractsScreen'
import InvoicesScreen from '../../screens/finance/InvoicesScreen'
import ExpensesScreen from '../../screens/finance/ExpensesScreen'
import RecurringScreen from '../../screens/finance/RecurringScreen'
import FinanceReportsScreen from '../../screens/finance/FinanceReportsScreen'

const Stack = createNativeStackNavigator()

export default function FinanceStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="FinanceHome" component={FinanceHomeScreen} />
      <Stack.Screen name="FinanceQuotes" component={QuotesScreen} />
      <Stack.Screen name="FinanceContracts" component={ContractsScreen} />
      <Stack.Screen name="FinanceInvoices" component={InvoicesScreen} />
      <Stack.Screen name="FinanceExpenses" component={ExpensesScreen} />
      <Stack.Screen name="FinanceRecurring" component={RecurringScreen} />
      <Stack.Screen name="FinanceReports" component={FinanceReportsScreen} />
    </Stack.Navigator>
  )
}
