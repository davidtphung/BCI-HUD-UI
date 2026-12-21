import { blank, clamp, type InputAdapter, type Frame } from './SignalAdapter'
import js from '@mediapipe/tasks-vision/vision_wasm_internal.js?url'
import wasm from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'
import model from 'ptmaker-vision-models/face_landmarker.task?url'
import type { FaceLandmarker } from '@mediapipe/tasks-vision'

export class WebcamMediaPipe implements InputAdapter {
  private video = document.createElement('video')
  private model?: FaceLandmarker
  private current = blank('Webcam')
  private next = 0
  private held = false
  private closed = false
  async start() {
    if (!navigator.mediaDevices) throw Error('Camera needs HTTPS or localhost')
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 480, facingMode: 'user' },
      audio: false,
    })
    if (this.closed) {
      stream.getTracks().forEach((t) => t.stop())
      return
    }
    this.video.srcObject = stream
    this.video.muted = true
    this.video.playsInline = true
    await this.video.play()
    const { FaceLandmarker } = await import('@mediapipe/tasks-vision')
    const detector = await FaceLandmarker.createFromOptions(
      { wasmLoaderPath: js, wasmBinaryPath: wasm },
      {
        baseOptions: { modelAssetPath: model },
        runningMode: 'VIDEO',
        outputFaceBlendshapes: true,
        numFaces: 1,
      },
    )
    if (this.closed) detector.close()
    else this.model = detector
  }
  sample(t: number): Frame {
    const f = this.current
    f.trigger_state = null
    f.commit_pulse = false
    f.t_ms = t
    if (this.model && t >= this.next && this.video.readyState >= 2) {
      this.next = t + 40
      const r = this.model.detectForVideo(this.video, t),
        points = r.faceLandmarks[0]
      if (!points) return (this.current = { ...blank('Webcam', t), confidence: 0, packet_dropped: true })
      const score = (name: string) =>
        r.faceBlendshapes[0].categories.find((v) => v.categoryName === name)?.score ?? 0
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
      const nose = points[1],
        left = points[33],
        end = points[263],
        chin = points[152]
      const span = Math.max(0.01, end.x - left.x)
      f.x = clamp(0.5 - (3 * (nose.x - (left.x + end.x) / 2)) / span)
      f.y = clamp(0.5 + 4 * ((nose.y - left.y) / Math.max(0.01, chin.y - left.y) - 0.39))
      f.confidence = 0.85
      f.packet_dropped = false
      f.ch = [l, right, f.intent_energy, brow]
    }
    return { ...this.current }
  }
  dispose() {
    this.closed = true
    this.model?.close()
    ;(this.video.srcObject as MediaStream | null)?.getTracks().forEach((t) => t.stop())
    this.video.srcObject = null
  }
}
