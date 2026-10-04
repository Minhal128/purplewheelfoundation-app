import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import MPHomeScreen from '../../Screen/MP/MPHomeScreen';
import MPCreatorProfileScreen from '../../Screen/MP/MPCreatorProfileScreen';
import NotificationScreen from '../../Screen/MP/NotificationScreen';
import PostDetailScreen from '../../Screen/MP/PostDetailScreen';

const Stack = createNativeStackNavigator();

const MPHomeStack = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="MPHomeMain" component={MPHomeScreen} />
      <Stack.Screen
        name="MPCreatorProfile"
        component={MPCreatorProfileScreen}
      />
      <Stack.Screen name="Notification" component={NotificationScreen} />
      <Stack.Screen name="PostDetail" component={PostDetailScreen} />
    </Stack.Navigator>
  );
};

export default MPHomeStack;

