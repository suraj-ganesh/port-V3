import { profile, skills, tools } from '../data/content';

export default function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="container about-grid">
        <figure className="about-portrait" data-reveal>
          <div className="portrait-frame">
            <img
              src={profile.portrait}
              alt={`${profile.name}, video editor`}
              loading="lazy"
            />
          </div>
          <figcaption>
            <span>{profile.name}</span>
            <span>{profile.location}</span>
          </figcaption>
        </figure>

        <div className="about-copy" data-reveal>
          <header className="section-head section-head--stack">
            <span className="index">02</span>
            <h2 id="about-title">Editing, grading, finishing.</h2>
          </header>

          <p className="lede">{profile.summary}</p>
          <p>
            I work across the full finish: structure and pacing in the edit, shot
            matching and looks in the grade, sound cleanup and mix, and motion
            graphics where they earn their place. I also build the occasional
            website when a project needs one.
          </p>

          <div className="about-block">
            <h3>Capabilities</h3>
            <ul className="skill-list">
              {skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </div>

          <div className="about-block">
            <h3>Tools</h3>
            <ul className="tool-list">
              {tools.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
          </div>

          <div className="about-block about-current">
            <h3>Currently</h3>
            <p>
              Video Editor at{' '}
              <a href={profile.company.url} target="_blank" rel="noreferrer">
                {profile.company.name}
              </a>{' '}
              (2025–present). Pursuing a BCA at Mechi Multiple Campus, Jhapa.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

