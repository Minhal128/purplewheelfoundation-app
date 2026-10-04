import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CharityHomeScreen from '../../Screen/Charity/CharityHomeScreen';
import SearchScreen from '../../Screen/Charity/SearchScreen';
import CampainDetailsScreen from '../../Screen/Charity/CampainDetailsScreen';
import AdminDashboardScreen from '../../Screen/Charity/AdminDashboardScreen';
import AddNewCampainScreen from '../../Screen/Charity/AddNewCampainScreen';
import DonationCheckoutScreen from '../../Screen/Charity/DonationCheckoutScreen';
import ThankYouScreen from '../../Screen/Charity/ThankYouScreen';
import VolunteerApplicationScreen from '../../Screen/Charity/VolunteerApplicationScreen';
import SwitchTabsScreen from '../../Screen/Charity/SwitchTabsScreen';

const Stack = createNativeStackNavigator();

const HomeStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CharityHomeMain" component={CharityHomeScreen} />
      <Stack.Screen name="Searchbar" component={SearchScreen} />
      <Stack.Screen name="CampainDetails" component={CampainDetailsScreen} />
      <Stack.Screen name="Admin" component={AdminDashboardScreen} />
      <Stack.Screen name="AddNewCampain" component={AddNewCampainScreen} />
      <Stack.Screen
        name="DonationCheckout"
        component={DonationCheckoutScreen}
      />
      <Stack.Screen name="ThankYou" component={ThankYouScreen} />
      <Stack.Screen name="VolunterApp" component={VolunteerApplicationScreen} />
      <Stack.Screen name="SiwtchTabs" component={SwitchTabsScreen} />
    </Stack.Navigator>
  );
};

export default HomeStack;

