import React from 'react';
import {View, Text, Image, TouchableOpacity, StyleSheet} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import {
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';

import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { usePlayer } from '../../context/PlayerContext';

const MusicPlayButton = () => {
  const { 
    currentTrack, 
    isPlaying, 
    isVolumeOn, 
    togglePlay, 
    toggleVolume 
  } = usePlayer();

  if (!currentTrack) return null;

  return (
    <View style={styles.container}>
      <Image
        source={currentTrack.thumbnailUrl ? { uri: currentTrack.thumbnailUrl } : require('../../assets/album.png')}
        style={styles.albumImage}
      />

      <View style={styles.textContainer}>
        <Text style={styles.title} numberOfLines={1}>{currentTrack.title}</Text>
        <Text style={styles.artist} numberOfLines={1}>
          {currentTrack.artist || (currentTrack.artistId ? currentTrack.artistId.name : 'Unknown Artist')}
        </Text>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity
          onPress={togglePlay}
          style={styles.iconButton}>
          <Icon
            name={isPlaying ? 'pause' : 'play'}
            size={moderateScale(20)}
            color="#fff"
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={toggleVolume}
          style={styles.iconButton}>
          <Icon
            name={isVolumeOn ? 'volume-high' : 'volume-mute'}
            size={moderateScale(20)}
            color="#fff"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default MusicPlayButton;

const styles = StyleSheet.create({
  container: {
    width: responsiveWidth(91),
    backgroundColor: 'black',
    borderRadius: moderateScale(18),
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    elevation: 5,
    shadowColor: '#000',
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(12),
  },

  albumImage: {
    width: responsiveWidth(13),
    height: responsiveWidth(13),
    borderRadius: moderateScale(10),
    resizeMode: 'contain',
  },

  textContainer: {
    flex: 1,
    marginLeft: moderateScale(10),
  },

  title: {
    color: 'white',
    fontSize: moderateScale(14),
    fontFamily: 'PlusJakartaSans-Bold',
  },

  artist: {
    color: '#cfcfcf',
    fontSize: moderateScale(12),
    marginTop: moderateScale(3),
    fontFamily: 'PlusJakartaSans-Regular',
  },

  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  iconButton: {
    marginLeft: moderateScale(10),
  },
});

