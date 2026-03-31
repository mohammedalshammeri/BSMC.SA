import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import ReportsHomeScreen from '../../screens/reports/ReportsHomeScreen'
import GeneratorScreen from '../../screens/reports/GeneratorScreen'

const Stack = createNativeStackNavigator()

export default function ReportsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ReportsHome" component={ReportsHomeScreen} />
      <Stack.Screen name="ReportsGenerator" component={GeneratorScreen} />
    </Stack.Navigator>
  )
}
