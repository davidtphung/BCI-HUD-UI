import { blank, clamp, type InputAdapter, type Frame } from './SignalAdapter'
import { Pinch, type CameraMode, type Hand } from './Pinch'
import js from '@mediapipe/tasks-vision/vision_wasm_internal.js?url'
import wasm from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'
import faceModel from 'ptmaker-vision-models/face_landmarker.task?url'
import handModel from 'ptmaker-vision-models/hand_landmarker.task?url'
import type { FaceLandmarker, HandLandmarker } from '@mediapipe/tasks-vision'

const files = { wasmLoaderPath: js, wasmBinaryPath: wasm }

export class WebcamMediaPipe implements InputAdapter {
  private video = document.createElement('video')
  private face?: FaceLandmarker
  private hands?: HandLandmarker
  private current = { ...blank('Webcam'), confidence: 0, packet_dropped: true }
  private next = 0
  private previousVideoTime = -1
  private lastFrame = -Infinity
  private held = false
  private closed = false
  mode: CameraMode = 'face'
  loading = true
  pinch = new Pinch()
  hand?: Hand
  get aspect() {
    return this.video.videoWidth / (this.video.videoHeight || 1) || 1
  }
  constructor(private unavailable: () => void = () => {}) {}
  async start() {
    if (!navigator.mediaDevices) throw Error('Camera needs HTTPS or localhost')
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, facingMode: 'user' },
      audio: false,
    })
    if (this.closed) {
      stream.getTracks().forEach((t) => t.stop())
      return
    }
    for (const track of stream.getVideoTracks())
      track.onended = () => {
        if (!this.closed) this.unavailable()
      }
    this.video.srcObject = stream
    this.video.muted = true
    this.video.playsInline = true
    await this.video.play()
    if (this.closed) return
    const { FaceLandmarker } = await import('@mediapipe/tasks-vision')
    const detector = await FaceLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: faceModel },
      runningMode: 'VIDEO',
      outputFaceBlendshapes: true,
      numFaces: 1,
    })
    if (this.closed) detector.close()
    else {
      this.face = detector
      this.loading = false
    }
  }
  async change(mode: CameraMode) {
    if (this.closed || this.loading || this.mode === mode) return
    this.loading = true
    this.invalidate()
    this.held = false
    this.pinch = new Pinch()
    try {
      if (mode !== 'face' && !this.hands) {
        const { HandLandmarker } = await import('@mediapipe/tasks-vision')
        const detector = await HandLandmarker.createFromOptions(files, {
          baseOptions: { modelAssetPath: handModel },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.6,
          minHandPresenceConfidence: 0.6,
          minTrackingConfidence: 0.55,
        })
        if (this.closed) {
          detector.close()
          return
        }
        this.hands = detector
      }
      this.mode = mode
    } finally {
      this.loading = false
    }
  }
  invalidate(message?: string) {
    this.pinch.reset(message)
    this.hand = undefined
    this.current = {
      ...blank('Webcam'),
      x: this.current.x,
      y: this.current.y,
      confidence: 0,
      packet_dropped: true,
    }
  }
  private detect(t: number) {
    const f = this.current
    if (this.mode !== 'hand-pinch') {
      const r = this.face!.detectForVideo(this.video, t)
      const points = r.faceLandmarks[0]
      if (!points) {
        this.invalidate('Show your face')
        return
      }
      const nose = points[1],
        left = points[33],
        end = points[263],
        chin = points[152]
      const span = Math.max(0.01, end.x - left.x)
      f.x = clamp(0.5 - (3 * (nose.x - (left.x + end.x) / 2)) / span)
      f.y = clamp(0.5 + 4 * ((nose.y - left.y) / Math.max(0.01, chin.y - left.y) - 0.39))
      if (this.mode === 'face') {
        const score = (name: string) =>
          r.faceBlendshapes[0]?.categories.find((v) => v.categoryName === name)?.score ?? 0
        const l = score('eyeBlinkLeft'),
          right = score('eyeBlinkRight'),
          brow = score('browInnerUp')
        const pulse = brow > 0.68 ? 'cancel' : l > 0.55 ? 'commit' : right > 0.55 ? 'undo' : null
        if (pulse && !this.held) f.trigger_state = pulse
        this.held = !!pulse
        f.commit_pulse = f.trigger_state === 'commit'
        f.intent_energy = clamp(
          (score('mouthPressLeft') + score('mouthPressRight')) * 1.8 + score('jawForward'),
        )
        f.ch = [l, right, f.intent_energy, brow]
      }
    }
    if (this.mode !== 'face') {
      this.hand = this.hands!.detectForVideo(this.video, t).landmarks[0]
      const result = this.pinch.track(
        this.hand,
        this.aspect,
        t,
        this.mode === 'head-pinch' ? { x: f.x, y: f.y } : undefined,
      )
      if (!result) {
        this.invalidate(this.pinch.status)
        return
      }
      f.x = result.x
      f.y = result.y
      f.commit_pulse = result.click
      f.trigger_state = result.click ? 'commit' : null
      f.intent_energy = this.pinch.progress
      f.ch = [f.x, f.y, this.pinch.progress, Number(result.click)]
    }
    f.confidence = 0.85
    f.packet_dropped = false
  }
  sample(t: number): Frame {
    this.current.trigger_state = null
    this.current.commit_pulse = false
    if (
      !this.closed &&
      !this.loading &&
      t >= this.next &&
      this.video.readyState >= 2 &&
      this.video.currentTime !== this.previousVideoTime
    ) {
      this.next = t + 40
      this.previousVideoTime = this.video.currentTime
      this.lastFrame = t
      try {
        this.detect(t)
      } catch {
        this.invalidate()
        this.unavailable()
      }
    } else if (t - this.lastFrame > 280 && !this.current.packet_dropped)
      this.invalidate('Tracking paused')
    return { ...this.current, t_ms: t }
  }
  dispose() {
    this.closed = true
    this.invalidate()
    this.face?.close()
    this.hands?.close()
    ;(this.video.srcObject as MediaStream | null)?.getTracks().forEach((t) => t.stop())
    this.video.srcObject = null
  }
}
