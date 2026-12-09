import { ArrowUpRight } from 'lucide-react';
import { profile } from '../data/content';

export default function Contact() {
  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="container contact-grid">
        <div data-reveal>
          <span className="index">04</span>
          <h2 id="contact-title">Have footage that needs a cut?</h2>
          <p className="contact-lede">
            Available for freelance edits, brand work, and full-time roles. Based
            in Jhapa, working remotely.
          </p>
          <div className="contact-actions">
            <a className="contact-email" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <a className="btn btn-solid" href={`mailto:${profile.email}`}>
              Start a project
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="contact-side" data-reveal>
          <dl className="contact-list">
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={profile.phoneHref}>{profile.phone}</a>
              </dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{profile.location}</dd>
            </div>
            <div>
              <dt>Availability</dt>
              <dd>{profile.availability}</dd>
            </div>
          </dl>

          <ul className="social-list">
            {profile.socials.map((social) => (
              <li key={social.label}>
                <a href={social.href} target="_blank" rel="noreferrer">
                  {social.label}
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>

          <a className="resume-link" href={profile.resume} download>
            Download CV / PDF
            <ArrowUpRight size={12} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

