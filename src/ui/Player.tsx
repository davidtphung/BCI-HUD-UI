import { useEffect, useRef, useState } from 'react'
import { FileAudio, Pause, Play, RotateCcw, SkipForward } from 'lucide-react'

export function Player({ locked }: { locked: boolean }) {
  const file = useRef<HTMLInputElement>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const [songs, queue] = useState<File[]>([])
  const [index, select] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(60)
  const [time, setTime] = useState(0)
  const [error, setError] = useState('')
  const song = songs[index]
  useEffect(() => {
    if (!song) return
    const url = URL.createObjectURL(song),
      el = audio.current!
    el.src = url
    setTime(0)
    setError('')
    return () => {
      el.pause()
      URL.revokeObjectURL(url)
    }
  }, [song])
  useEffect(() => {
    audio.current!.volume = volume / 100
  }, [volume, song])
  useEffect(() => {
    if (locked) audio.current!.pause()
  }, [locked])
  return (
    <>
      <input
        hidden
        ref={file}
        type="file"
        disabled={!window.isSecureContext}
        multiple
        accept="audio/*"
        onChange={(e) => {
          const a = Array.from(e.target.files ?? [])
          if (a.length) {
            queue(a)
            select(0)
          }
        }}
      />
      <audio
        ref={audio}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        onTimeUpdate={(e) => setTime(Math.floor(e.currentTarget.currentTime))}
        onError={() => setError('Choose an audio file this browser can play.')}
      />
      <button disabled={!window.isSecureContext} onClick={() => file.current?.click()}>
        <FileAudio />
        Choose local songs
      </button>
      {song ? (
        <>
          <b className="break-all">
            {song.name} · {Math.floor(time / 60)}:{String(time % 60).padStart(2, '0')}
          </b>
          <div className="flex gap-2 flex-wrap">
            <button
              className="lit"
              onClick={() => {
                const el = audio.current!
                if (playing) el.pause()
                else
                  void el
                    .play()
                    .catch(() => setError('Check the file format and browser audio permission.'))
              }}
            >
              {playing ? <Pause /> : <Play />}
              {playing ? 'Pause' : 'Play song'}
            </button>
            <button
              onClick={() => {
                audio.current!.currentTime = 0
              }}
            >
              <RotateCcw />
              Restart
            </button>
            <button disabled={songs.length < 2} onClick={() => select((index + 1) % songs.length)}>
              <SkipForward />
              Next song
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setVolume(Math.max(0, volume - 10))}>Softer</button> {volume}%
            <button onClick={() => setVolume(Math.min(100, volume + 10))}>Louder</button>
          </div>
          <p>{error}</p>
        </>
      ) : (
        <p>
          Choose tracks on this device, then use a single switch or dwell to control playback. Audio
          files stay on your device.
        </p>
      )}
    </>
  )
}
