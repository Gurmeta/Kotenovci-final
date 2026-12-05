// Horizontal framing of the background video on portrait screens, where only a
// narrow slice of the 16:9 picture fits. Each pair is [seconds, percent] and
// matches public/video/kotenovci.mp4: update it when the video changes.
const KEYFRAMES = [
  [0, 50],
  [8.8, 50], // the flags fade in
  [10, 28], // Bulgarian flag
  [11, 28],
  [13, 80], // village flag with the coat of arms
  [14.4, 80],
  [14.96, 50], // back to the opening shot
]

const ease = (x) => x * x * (3 - 2 * x)

export function framingAt(time) {
  const next = KEYFRAMES.findIndex(([at]) => at > time)
  if (next === 0) return KEYFRAMES[0][1]
  if (next === -1) return KEYFRAMES[KEYFRAMES.length - 1][1]

  const [fromTime, from] = KEYFRAMES[next - 1]
  const [toTime, to] = KEYFRAMES[next]
  return from + (to - from) * ease((time - fromTime) / (toTime - fromTime))
}
