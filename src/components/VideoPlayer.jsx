/**
 * VideoPlayer — renders one YouTube video in a responsive 16:9 embed.
 *
 * Uses youtube-nocookie.com so no tracking cookies are set until playback.
 * `video` is one entry from src/data/curriculum-videos.json.
 */
export default function VideoPlayer({ video }) {
  if (!video) {
    return <div className="player-placeholder">Select a topic to load a lesson video.</div>
  }

  return (
    <div className="player">
      <div className="player-frame">
        <iframe
          key={video.videoId}
          src={`https://www.youtube-nocookie.com/embed/${video.videoId}?rel=0`}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          loading="lazy"
        />
      </div>

      <div className="player-details">
        <h2>{video.title}</h2>
        <p className="player-meta">
          <span>{video.channel}</span>
          {video.embeddable && <span className="badge">embed verified</span>}
        </p>
      </div>
    </div>
  )
}
