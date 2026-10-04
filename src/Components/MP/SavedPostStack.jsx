import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import NotificationScreen from '../../Screen/MP/NotificationScreen';
import SavedPostScreen from '../../Screen/MP/SavedPostSCreen';

const Stack = createNativeStackNavigator();

const SavedPostStack = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="SavedPostMain" component={SavedPostScreen} />
      <Stack.Screen name="Notification" component={NotificationScreen} />
    </Stack.Navigator>
  );
};

export default SavedPostStack;

