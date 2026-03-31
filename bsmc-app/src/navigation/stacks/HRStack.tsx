import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'

import HRHomeScreen from '../../screens/hr/HRHomeScreen'
import EmployeesScreen from '../../screens/hr/EmployeesScreen'
import AttendanceScreen from '../../screens/hr/AttendanceScreen'
import LeavesScreen from '../../screens/hr/LeavesScreen'
import PayrollScreen from '../../screens/hr/PayrollScreen'
import PerformanceScreen from '../../screens/hr/PerformanceScreen'
import LoansScreen from '../../screens/hr/LoansScreen'
import WarningsScreen from '../../screens/hr/WarningsScreen'
import DocumentsScreen from '../../screens/hr/DocumentsScreen'
import OnboardingScreen from '../../screens/hr/OnboardingScreen'
import RequestsScreen from '../../screens/hr/RequestsScreen'

const Stack = createNativeStackNavigator()

export default function HRStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HRHome" component={HRHomeScreen} />
      <Stack.Screen name="HREmployees" component={EmployeesScreen} />
      <Stack.Screen name="HRAttendance" component={AttendanceScreen} />
      <Stack.Screen name="HRLeaves" component={LeavesScreen} />
      <Stack.Screen name="HRPayroll" component={PayrollScreen} />
      <Stack.Screen name="HRPerformance" component={PerformanceScreen} />
      <Stack.Screen name="HRLoans" component={LoansScreen} />
      <Stack.Screen name="HRWarnings" component={WarningsScreen} />
      <Stack.Screen name="HRDocuments" component={DocumentsScreen} />
      <Stack.Screen name="HROnboarding" component={OnboardingScreen} />
      <Stack.Screen name="HRRequests" component={RequestsScreen} />
    </Stack.Navigator>
  )
}
