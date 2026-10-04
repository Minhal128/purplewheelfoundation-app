import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import ExploreScreen from '../../Screen/Entertainment/ExploreScreen';
import MusicCategoryScreen from './MusicCategoryScreen';
import ArtistProfileScreen from './ArtistProfileScreen';
import AlbumScreen from './AlbumScreen';
import PodcastCategoryScreen from './PodcastCategoryScreen';
import PodcastPreviewScreen from './PodcastPreviewScreen';
import VideoCategoryScreen from './VideoCategoryScreen';
import VideoPreviewScreen from './VideoPreviewScreen';

const Stack = createNativeStackNavigator();

const EntertainmentNavigationStack = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="ExploreMain" component={ExploreScreen} />
      <Stack.Screen name="MusicCategory" component={MusicCategoryScreen} />
      <Stack.Screen name="ArtistProfile" component={ArtistProfileScreen} />
      <Stack.Screen name="Album" component={AlbumScreen} />
      <Stack.Screen name="PodcastCategory" component={PodcastCategoryScreen} />
      <Stack.Screen name="PodcastPreview" component={PodcastPreviewScreen} />
      <Stack.Screen name="VideoCategory" component={VideoCategoryScreen} />
      <Stack.Screen name="VideoPreview" component={VideoPreviewScreen} />
    </Stack.Navigator>
  );
};

export default EntertainmentNavigationStack;

