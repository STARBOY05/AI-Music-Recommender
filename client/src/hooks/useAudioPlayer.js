import { useEffect, useRef, useState } from "react";

export function useAudioPlayer() {
  const audioRef = useRef(null);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.7);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.volume = 0.7;
    }

    const audio = audioRef.current;

    const onEnded = () => {
      setIsPlaying(false);
      setCurrentIndex((index) => {
        if (index >= 0 && index < queue.length - 1) {
          const nextIndex = index + 1;
          const nextSong = queue[nextIndex];

          if (nextSong) {
            audio.src = nextSong.audioUrl;
            audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
            setCurrentSong(nextSong);
            setCurrentTime(0);
            return nextIndex;
          }
        }

        return index;
      });
    };

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onVolumeChange = () => setVolumeState(audio.volume);

    audio.addEventListener("ended", onEnded);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("durationchange", onLoadedMetadata);
    audio.addEventListener("volumechange", onVolumeChange);

    return () => {
      audio.pause();
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("durationchange", onLoadedMetadata);
      audio.removeEventListener("volumechange", onVolumeChange);
    };
  }, [queue]);

  async function playSong(song, nextQueue = queue) {
    if (!audioRef.current) {
      return;
    }

    if (nextQueue?.length) {
      setQueue(nextQueue);
      const nextIndex = nextQueue.findIndex((item) => item._id === song._id);
      setCurrentIndex(nextIndex);
    }

    if (currentSong?._id !== song._id) {
      audioRef.current.src = song.audioUrl;
      setCurrentSong(song);
      setCurrentTime(0);
    }

    await audioRef.current.play();
    setIsPlaying(true);
  }

  function pauseSong() {
    if (!audioRef.current) {
      return;
    }

    audioRef.current.pause();
    setIsPlaying(false);
  }

  function toggleSong(song) {
    if (!song) {
      return;
    }

    if (isPlaying && currentSong?._id === song._id) {
      pauseSong();
    } else {
      playSong(song);
    }
  }

  function playWithQueue(song, nextQueue = []) {
    return playSong(song, nextQueue);
  }

  async function playAtIndex(nextIndex) {
    if (!audioRef.current || nextIndex < 0 || nextIndex >= queue.length) {
      return;
    }

    const song = queue[nextIndex];
    audioRef.current.src = song.audioUrl;
    setCurrentSong(song);
    setCurrentIndex(nextIndex);
    setCurrentTime(0);
    await audioRef.current.play();
    setIsPlaying(true);
  }

  function playNext() {
    if (currentIndex < queue.length - 1) {
      playAtIndex(currentIndex + 1);
    }
  }

  function playPrevious() {
    if (currentIndex > 0) {
      playAtIndex(currentIndex - 1);
    }
  }

  function seekTo(time) {
    if (!audioRef.current) {
      return;
    }

    audioRef.current.currentTime = time;
    setCurrentTime(time);
  }

  function setVolume(volumeLevel) {
    if (!audioRef.current) {
      return;
    }

    audioRef.current.volume = volumeLevel;
    setVolumeState(volumeLevel);
  }

  return {
    currentSong,
    currentIndex,
    currentTime,
    duration,
    isPlaying,
    queue,
    volume,
    playNext,
    playPrevious,
    playWithQueue,
    toggleSong,
    seekTo,
    setVolume
  };
}
