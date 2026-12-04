const wavePath =
  'M0,220 C240,140 480,140 720,220 S1200,300 1440,220 S1920,140 2160,220 S2640,300 2880,220 L2880,400 L0,400 Z'

const waveLayers = ['wp-waves-1', 'wp-waves-2', 'wp-waves-3']

function Wallpaper() {
  return (
    <div className="wallpaper" aria-hidden="true">
      <div className="wp-glow wp-glow-a" />
      <div className="wp-glow wp-glow-b" />
      <div className="wp-glow wp-glow-c" />

      {waveLayers.map((layer) => (
        <svg
          key={layer}
          className={`wp-waves ${layer}`}
          viewBox="0 0 2880 400"
          preserveAspectRatio="none"
        >
          <path d={wavePath} />
        </svg>
      ))}
    </div>
  )
}

export default Wallpaper