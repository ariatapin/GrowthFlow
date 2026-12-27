import React from 'react'
import {
  AbsoluteFill,
  Composition,
  Freeze,
  Sequence,
  continueRender,
  delayRender,
  cancelRender,
  registerRoot,
  staticFile,
  useCurrentFrame,
  interpolate,
} from 'remotion'
import { Audio } from '@remotion/media'
import { Hook, Dashboard, Closing } from './Sales'
import { Capture, Assistant } from './Inbox'
import { Pipeline, Automation } from './Pipeline'
import { ink, lin, move, pos, Waves } from './Design'
const fontsReady = Promise.all(
  ['regular', 'bold'].map(async (file, i) => {
    const face = new FontFace('Inter', 'url(' + staticFile('brand/inter-' + file + '.woff') + ')', {
      weight: i ? '700' : '400',
    })
    document.fonts.add(await face.load())
  }),
)
const scenes = [
  [0, 90, Hook],
  [90, 120, Dashboard],
  [210, 180, Capture],
  [390, 120, Assistant],
  [510, 150, Pipeline],
  [660, 120, Automation],
  [780, 120, Closing],
] as const
const Film = ({ sounds = [] }: { sounds?: string[] }) => {
  // Keep the wait handle scoped to this composition's render lifecycle.
  const [fonts] = React.useState(() => delayRender('Inter'))
  React.useEffect(() => {
    fontsReady.then(() => continueRender(fonts)).catch(cancelRender)
  }, [fonts])
  const frame = useCurrentFrame()
  const dark = Math.max(lin(frame, 81, 99, 1, 0), lin(frame, 771, 789))
  return (
    <AbsoluteFill
      style={{
        background: '#031d19',
        fontFamily: 'Inter',
        color: ink,
        fontSize: 30,
        overflow: 'hidden',
      }}
    >
      <AbsoluteFill style={{ opacity: lin(frame, 885, 899, 1, 0) }}>
        {dark < 1 && <Waves />}
        {dark > 0 && (
          <AbsoluteFill style={{ opacity: dark }}>
            <Waves dark />
          </AbsoluteFill>
        )}
        {scenes.map(([start, length, Component], index) => {
          const f = frame - start
          const exit = index === 6 ? 0 : lin(f, length - 7, length)
          return (
            <Sequence key={start} from={start} durationInFrames={length} name={Component.name}>
              <AbsoluteFill
                style={{ opacity: 1 - 0.82 * exit, transform: move(0, 0, 1 - 0.065 * exit * exit) }}
              >
                <Component />
              </AbsoluteFill>
            </Sequence>
          )
        })}
      </AbsoluteFill>
      {sounds.includes('music') && (
        <Audio
          src={staticFile('audio/music.mp3')}
          volume={(f) => interpolate(f, [0, 15, 870, 899], [0, 0.22, 0.22, 0])}
        />
      )}
      {sounds.includes('click') &&
        [44, 182, 252, 297, 432, 551, 576, 612, 741].map((at) => (
          <Sequence key={at} from={at} durationInFrames={14}>
            <Audio src={staticFile('audio/click.mp3')} volume={0.4} />
          </Sequence>
        ))}
      {sounds.includes('success') && (
        <Sequence from={614} durationInFrames={45}>
          <Audio src={staticFile('audio/success.mp3')} volume={0.5} />
        </Sequence>
      )}
    </AbsoluteFill>
  )
}
const Review = () => (
  <AbsoluteFill>
    {[68, 187, 246, 311, 360, 487, 535, 574, 644, 761, 790, 866].map((n, i) => (
      <div
        key={n}
        style={{
          ...pos((i % 3) * 360, Math.floor(i / 3) * 450, 1080, 1350),
          transformOrigin: 'top left',
          transform: 'scale(.3333333333)',
          overflow: 'hidden',
        }}
      >
        <Freeze frame={n}>
          <Film />
        </Freeze>
      </div>
    ))}
  </AbsoluteFill>
)
const Root = () => (
  <>
    <Composition
      id="GrowthFlow"
      component={Film}
      width={1080}
      height={1350}
      fps={30}
      durationInFrames={900}
      defaultProps={{ sounds: [] as string[] }}
    />
    <Composition
      id="Review"
      component={Review}
      width={1080}
      height={1800}
      fps={30}
      durationInFrames={900}
    />
  </>
)
registerRoot(Root)
