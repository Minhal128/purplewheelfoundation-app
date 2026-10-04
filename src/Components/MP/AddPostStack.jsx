import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import NotificationScreen from '../../Screen/MP/NotificationScreen';
import MPPostScreen from '../../Screen/MP/MPPostScreen';

const Stack = createNativeStackNavigator();

const AddPostStack = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="AddPostMain" component={MPPostScreen} />
      <Stack.Screen name="Notification" component={NotificationScreen} />
    </Stack.Navigator>
  );
};

export default AddPostStack;

