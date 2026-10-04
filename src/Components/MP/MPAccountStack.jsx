import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import NotificationScreen from '../../Screen/MP/NotificationScreen';
import MPAccountScreen from '../../Screen/MP/MPAccountScreen';
import MPEditDraftPostScreen from '../../Screen/MP/MpEditDraftPostScreen';
import MPEditSchedulePostScreen from '../../Screen/MP/MPEditSchedulePostScreen';

const Stack = createNativeStackNavigator();

const MPAccountStack = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="MPAccountMain" component={MPAccountScreen} />
      <Stack.Screen name="Notification" component={NotificationScreen} />
      <Stack.Screen name="EditDraftPost" component={MPEditDraftPostScreen} />
      <Stack.Screen
        name="EditSchedulePost"
        component={MPEditSchedulePostScreen}
      />
    </Stack.Navigator>
  );
};

export default MPAccountStack;

