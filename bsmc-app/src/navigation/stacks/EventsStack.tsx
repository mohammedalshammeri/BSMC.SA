import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import EventsHomeScreen from '../../screens/events/EventsHomeScreen'
import TimelineScreen from '../../screens/events/TimelineScreen'
import VendorsScreen from '../../screens/events/VendorsScreen'
import GuestsScreen from '../../screens/events/GuestsScreen'
import AttendeesScreen from '../../screens/events/AttendeesScreen'
import SponsorsScreen from '../../screens/events/SponsorsScreen'
import AgendaScreen from '../../screens/events/AgendaScreen'
import FeedbackScreen from '../../screens/events/FeedbackScreen'

const Stack = createNativeStackNavigator()

export default function EventsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="EventsHome" component={EventsHomeScreen} />
      <Stack.Screen name="EvtTimeline" component={TimelineScreen} />
      <Stack.Screen name="EvtVendors" component={VendorsScreen} />
      <Stack.Screen name="EvtGuests" component={GuestsScreen} />
      <Stack.Screen name="EvtAttendees" component={AttendeesScreen} />
      <Stack.Screen name="EvtSponsors" component={SponsorsScreen} />
      <Stack.Screen name="EvtAgenda" component={AgendaScreen} />
      <Stack.Screen name="EvtFeedback" component={FeedbackScreen} />
    </Stack.Navigator>
  )
}
