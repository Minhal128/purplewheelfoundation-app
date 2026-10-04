import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import LibraryScreen from '../../Screen/Entertainment/LibraryScreen';
import PlaylistScreen from './PlaylistScreen';
import AddNewPlaylistScreen from './AddNewPlaylistScreen';
import LikedSonglistScreen from './LikedSongListScreen';

const Stack = createNativeStackNavigator();

const LibraryStack = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="LibraryMain" component={LibraryScreen} />
      <Stack.Screen name="Playlist" component={PlaylistScreen} />
      <Stack.Screen name="AddNewPlaylist" component={AddNewPlaylistScreen} />
      <Stack.Screen name="LikedSong" component={LikedSonglistScreen} />
    </Stack.Navigator>
  );
};

export default LibraryStack;

