/** Grabadora de micrófono con MediaRecorder. */
export class MicRecorder {
  private recorder: MediaRecorder | null = null
  private stream: MediaStream | null = null
  private chunks: Blob[] = []

  async start(): Promise<void> {
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true }
    })
    this.chunks = []
    this.recorder = new MediaRecorder(this.stream)
    this.recorder.ondataavailable = (e) => {
      if (e.data.size > 0) this.chunks.push(e.data)
    }
    this.recorder.start()
  }

  /** Detiene la grabación y devuelve una URL reproducible (blob:). */
  stop(): Promise<string> {
    return new Promise((resolve, reject) => {
      const rec = this.recorder
      if (!rec) {
        reject(new Error('No hay grabación en curso.'))
        return
      }
      rec.onstop = () => {
        const blob = new Blob(this.chunks, { type: rec.mimeType || 'audio/webm' })
        this.stream?.getTracks().forEach((t) => t.stop())
        this.stream = null
        this.recorder = null
        resolve(URL.createObjectURL(blob))
      }
      rec.stop()
    })
  }

  cancel(): void {
    if (this.recorder && this.recorder.state !== 'inactive') {
      this.recorder.onstop = null
      this.recorder.stop()
    }
    this.stream?.getTracks().forEach((t) => t.stop())
    this.stream = null
    this.recorder = null
  }
}

/** Reproduce una URL de audio y se resuelve cuando termina. */
export function playAudioUrl(url: string): Promise<void> {
  return new Promise((resolve) => {
    const audio = new Audio(url)
    audio.onended = () => resolve()
    audio.onerror = () => resolve()
    void audio.play().catch(() => resolve())
  })
}
