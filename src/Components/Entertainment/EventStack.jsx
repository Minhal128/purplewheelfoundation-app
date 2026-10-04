import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import EventsScreen from '../../Screen/Entertainment/EventsScreen';
import EventDetailsScreen from '../../Screen/Entertainment/EventDetailScreen';

const Stack = createNativeStackNavigator();

const EventStack = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="EventMain" component={EventsScreen} />
      <Stack.Screen name="EventDetail" component={EventDetailsScreen} />
    </Stack.Navigator>
  );
};

export default EventStack;

