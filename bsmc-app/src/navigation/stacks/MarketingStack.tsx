import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import MarketingHomeScreen from '../../screens/marketing/MarketingHomeScreen'
import CampaignsScreen from '../../screens/marketing/CampaignsScreen'
import MktCalendarScreen from '../../screens/marketing/MktCalendarScreen'
import BrandKitScreen from '../../screens/marketing/BrandKitScreen'
import CompetitorsScreen from '../../screens/marketing/CompetitorsScreen'
import MktReportsScreen from '../../screens/marketing/MktReportsScreen'

const Stack = createNativeStackNavigator()

export default function MarketingStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MarketingHome" component={MarketingHomeScreen} />
      <Stack.Screen name="MktCampaigns" component={CampaignsScreen} />
      <Stack.Screen name="MktCalendar" component={MktCalendarScreen} />
      <Stack.Screen name="MktBrandKit" component={BrandKitScreen} />
      <Stack.Screen name="MktCompetitors" component={CompetitorsScreen} />
      <Stack.Screen name="MktReports" component={MktReportsScreen} />
    </Stack.Navigator>
  )
}
