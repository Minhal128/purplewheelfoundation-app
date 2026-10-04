import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import StoryScreen from '../../Screen/Charity/StoryScreen';
import StoryDetailsScreen from '../../Screen/Charity/StoryDetailScreen';
import AdminDashboardScreen from '../../Screen/Charity/AdminDashboardScreen';
import SwitchTabsScreen from '../../Screen/Charity/SwitchTabsScreen';

const Stack = createNativeStackNavigator();

const StoryStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="StoryMain" component={StoryScreen} />
      <Stack.Screen name="StoryDetail" component={StoryDetailsScreen} />
      <Stack.Screen name="Admin" component={AdminDashboardScreen} />
      <Stack.Screen name="SiwtchTabs" component={SwitchTabsScreen} />
    </Stack.Navigator>
  );
};

export default StoryStack;

