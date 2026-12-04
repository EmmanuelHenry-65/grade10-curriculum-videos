import { useMemo, useState } from 'react'
import curriculum from './data/curriculum-videos.json'
import VideoPlayer from './components/VideoPlayer.jsx'

export default function App() {
  const [topicId, setTopicId] = useState(curriculum.topics[0]?.id)
  const [videoId, setVideoId] = useState(curriculum.topics[0]?.videos[0]?.videoId)

  const topicsBySubject = useMemo(() => {
    const groups = new Map()
    for (const topic of curriculum.topics) {
      if (!groups.has(topic.subject)) groups.set(topic.subject, [])
      groups.get(topic.subject).push(topic)
    }
    return [...groups.entries()]
  }, [])

  const topic = curriculum.topics.find((t) => t.id === topicId)
  const video = topic?.videos.find((v) => v.videoId === videoId) ?? topic?.videos[0]

  function selectTopic(nextTopic) {
    setTopicId(nextTopic.id)
    setVideoId(nextTopic.videos[0]?.videoId)
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <header className="brand">
          <span className="brand-mark">G10</span>
          <div>
            <h1>Lesson Videos</h1>
            <p>{curriculum.curriculum}</p>
          </div>
        </header>

        <nav>
          {topicsBySubject.map(([subject, topics]) => (
            <section key={subject} className="subject-group">
              <h2>{subject}</h2>
              {topics.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={item.id === topicId ? 'topic active' : 'topic'}
                  onClick={() => selectTopic(item)}
                >
                  <span className="topic-name">{item.subStrand}</span>
                  <span className="topic-count">{item.videos.length} video{item.videos.length === 1 ? '' : 's'}</span>
                </button>
              ))}
            </section>
          ))}
        </nav>
      </aside>

      <main className="content">
        {topic && (
          <>
            <div className="topic-header">
              <p className="eyebrow">
                {topic.subject} · {topic.strand}
              </p>
              <h2>{topic.subStrand}</h2>
              <p className="objective">{topic.learningObjective}</p>
            </div>

            <VideoPlayer video={video} />

            <section className="video-list">
              <h3>Videos for this topic</h3>
              <ul>
                {topic.videos.map((item) => (
                  <li key={item.videoId}>
                    <button
                      type="button"
                      className={item.videoId === video?.videoId ? 'video-option active' : 'video-option'}
                      onClick={() => setVideoId(item.videoId)}
                    >
                      <img src={item.thumbnail} alt="" width="120" height="68" loading="lazy" />
                      <span>
                        <strong>{item.title}</strong>
                        <em>{item.channel}</em>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <p className="footnote">
              Swapping in your own curriculum: edit <code>src/data/curriculum-videos.json</code>. Each topic
              takes a list of videos keyed by the 11-character YouTube ID.
            </p>
          </>
        )}
      </main>
    </div>
  )
}
