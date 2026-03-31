import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import ReposHomeScreen from '../../screens/repos/ReposHomeScreen'

const Stack = createNativeStackNavigator()

export default function ReposStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ReposHome" component={ReposHomeScreen} />
    </Stack.Navigator>
  )
}
