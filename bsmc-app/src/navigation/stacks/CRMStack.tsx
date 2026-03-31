import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import CRMHomeScreen from '../../screens/crm/CRMHomeScreen'
import ClientsScreen from '../../screens/crm/ClientsScreen'
import EmailTemplatesScreen from '../../screens/crm/EmailTemplatesScreen'
import DealsScreen from '../../screens/crm/DealsScreen'

const Stack = createNativeStackNavigator()

export default function CRMStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CRMHome" component={CRMHomeScreen} />
      <Stack.Screen name="CRMClients" component={ClientsScreen} />
      <Stack.Screen name="CRMDeals" component={DealsScreen} />
      <Stack.Screen name="CRMEmailTemplates" component={EmailTemplatesScreen} />
    </Stack.Navigator>
  )
}
