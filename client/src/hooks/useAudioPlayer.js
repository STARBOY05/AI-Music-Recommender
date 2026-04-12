import { useEffect, useRef, useState } from "react";

export function useAudioPlayer() {
  const audioRef = useRef(null);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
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
            return nextIndex;
          }
        }

        return index;
      });
    };
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.pause();
      audio.removeEventListener("ended", onEnded);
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
  }

  function setVolume(volume) {
    if (!audioRef.current) {
      return;
    }
    audioRef.current.volume = volume;
  }

  function getCurrentTime() {
    if (!audioRef.current) {
      return 0;
    }
    return audioRef.current.currentTime;
  }

  function getDuration() {
    if (!audioRef.current) {
      return 0;
    }
    return audioRef.current.duration;
  }

  return {
    currentSong,
    currentIndex,
    isPlaying,
    queue,
    playNext,
    playPrevious,
    playWithQueue,
    toggleSong,
    seekTo,
    setVolume,
    getCurrentTime,
    getDuration
  };
}
