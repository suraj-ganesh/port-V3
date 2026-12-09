import { ArrowDownRight, Play } from 'lucide-react';
import { profile, projects, type Project } from '../data/content';

type HeroProps = {
  onOpen: (project: Project) => void;
};

export default function Hero({ onOpen }: HeroProps) {
  const reel = projects[0];

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="hero-kicker">
            <span>{profile.role}</span>
            <span>{profile.location}</span>
          </p>
          <h1 className="hero-title" id="hero-title">
            Cinematic stories,
            <span>color &amp; motion.</span>
          </h1>
          <p className="hero-lede">{profile.bio}</p>
            <div className="hero-actions">
            <a className="btn btn-solid" href="#work">
              View work
              <ArrowDownRight size={16} aria-hidden="true" />
            </a>
            <a className="btn btn-ghost" href={profile.resume} download>
              Download CV
            </a>
          </div>
          <dl className="hero-facts">
            <div>
              <dt>Currently</dt>
              <dd>Video Editor, {profile.company.name}</dd>
            </div>
            <div>
              <dt>Focus</dt>
              <dd>Edit · Grade · Motion</dd>
            </div>
          </dl>
        </div>

        <div className="hero-media">
          <button
            type="button"
            className="reel"
            onClick={() => onOpen(reel)}
            aria-label={`Play ${reel.title}`}
          >
            <img src={reel.cover} alt="" fetchPriority="high" />
            <span className="reel-top">
              <span>Showreel</span>
              <span>2024 — 26</span>
            </span>
            <span className="reel-play">
              <Play size={18} fill="currentColor" aria-hidden="true" />
            </span>
            <span className="reel-caption">
              <span>{reel.title}</span>
              <span>{reel.discipline}</span>
            </span>
          </button>
          <p className="reel-note">
            Selected cuts from promos, testimonials, and campaigns.
          </p>
        </div>
      </div>

      <div className="container hero-footline">
        <span>Scroll</span>
        <span>Jhapa · Nepal · 2026</span>
      </div>
    </section>
  );
}
