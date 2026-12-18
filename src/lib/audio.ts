const RATE = 16000

/** Convierte una grabación (URL blob:) a audio mono de 16 kHz, el formato que usa Whisper. */
export async function toMono16k(url: string): Promise<Float32Array> {
  const data = await (await fetch(url)).arrayBuffer()
  const ctx = new AudioContext()
  try {
    const decoded = await ctx.decodeAudioData(data)
    const offline = new OfflineAudioContext(1, Math.max(1, Math.ceil(decoded.duration * RATE)), RATE)
    const source = offline.createBufferSource()
    source.buffer = decoded
    source.connect(offline.destination)
    source.start()
    const rendered = await offline.startRendering()
    return rendered.getChannelData(0).slice()
  } finally {
    await ctx.close()
  }
}
