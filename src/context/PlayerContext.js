import React, {createContext, useState, useContext} from 'react';

const PlayerContext = createContext();

export const PlayerProvider = ({children}) => {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isVolumeOn, setIsVolumeOn] = useState(true);

  const playNewTrack = (track) => {
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  const togglePlay = () => setIsPlaying(!isPlaying);
  const toggleVolume = () => setIsVolumeOn(!isVolumeOn);

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        isVolumeOn,
        playNewTrack,
        togglePlay,
        toggleVolume,
        setIsPlaying,
      }}>
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
};
