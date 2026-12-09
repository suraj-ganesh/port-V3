import { education, experience } from '../data/content';

export default function Experience() {
  return (
    <section
      id="experience"
      className="section experience"
      aria-labelledby="experience-title"
    >
      <div className="container">
        <header className="section-head" data-reveal>
          <span className="index">03</span>
          <h2 id="experience-title">Experience &amp; education</h2>
          <p>
            Hands-on since 2024. In-house at Kharaayo Inc. since 2025, finishing
            brand and campaign work while studying computer applications.
          </p>
        </header>

        <div className="timeline">
          {experience.map((item) => (
            <article
              className="timeline-row"
              key={`${item.role}-${item.period}`}
              data-reveal
            >
              <p className="timeline-period">{item.period}</p>
              <div className="timeline-main">
                <h3>
                  {item.role} <span>· {item.org}</span>
                </h3>
                <ul>
                  {item.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        <div className="education" data-reveal>
          <h3 className="minor-heading">Education</h3>
          <div className="timeline timeline--edu">
            {education.map((item) => (
              <article className="timeline-row" key={item.degree}>
                <p className="timeline-period">{item.period}</p>
                <div className="timeline-main">
                  <h3>{item.degree}</h3>
                  <p>{item.school}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

