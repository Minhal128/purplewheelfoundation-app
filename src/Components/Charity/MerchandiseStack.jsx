import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MerchandiseScreen from '../../Screen/Charity/MerchandiseScreen';
import MerchandiseDetailsScreen from '../../Screen/Charity/MerchandiseDetailsScreen';
import CheckOutCartScreen from '../../Screen/Charity/CheckOutCartScreen';
import ThankYouScreen from '../../Screen/Charity/ThankYouScreen';
import AdminDashboardScreen from '../../Screen/Charity/AdminDashboardScreen';
import SwitchTabsScreen from '../../Screen/Charity/SwitchTabsScreen';

const Stack = createNativeStackNavigator();

const MerchandiseStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MerchandiseMain" component={MerchandiseScreen} />
      <Stack.Screen
        name="MerchandiseDetail"
        component={MerchandiseDetailsScreen}
      />
      <Stack.Screen name="CheckOutCart" component={CheckOutCartScreen} />
      <Stack.Screen name="ThankYou" component={ThankYouScreen} />
      <Stack.Screen name="Admin" component={AdminDashboardScreen} />
      <Stack.Screen name="SiwtchTabs" component={SwitchTabsScreen} />
    </Stack.Navigator>
  );
};

export default MerchandiseStack;

