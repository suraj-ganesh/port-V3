import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { skills } from '../data/content';

const sections = [
  {
    id: 'journey',
    lead: 'My',
    emphasis: 'Journey',
    text: [
      { type: 'intro', content: 'My path blends video editing, motion design, and web development—three disciplines that share the same core: turning an idea into a clear, memorable experience.' },
      { type: 'heading', content: 'Education' },
      { type: 'item', content: '2023–Present — Bachelor of Computer Application (BCA), Mechi Multiple Campus, Jhapa' },
      { type: 'item', content: '2021–2023 — Higher Secondary Education (Science), St. Xavier\'s School, Deonia' },
      { type: 'heading', content: 'Experience' },
      { type: 'item', content: '2025–Present — Video Editor, Kharaayo Inc.<br/>Producing and editing digital content for media channels using DaVinci Resolve and Premiere Pro. Color grading, motion graphics, audio mixing, and collaborative delivery on deadline.' },
      { type: 'item', content: '2024–2025 — Video Editor, Freelance / Learning.<br/>Executed client projects from concept to final cut while mastering advanced grading, motion graphics, and sound design techniques.' },
    ],
  },
  {
    id: 'philosophy',
    lead: 'Design',
    emphasis: 'Philosophy',
    text: [
      { type: 'intro', content: 'Start with the idea, not the tool. The best visual language is the simplest one that still gives the work character.' },
      { type: 'body', content: 'Every cut, color decision, and motion curve should serve the story—never decorate it. I aim for work that feels inevitable: like it couldn\'t have been made any other way.' },
      { type: 'principles', content: ['Clarity over cleverness', 'Restraint over noise', 'Details that reward a second look'] },
    ],
  },
  {
    id: 'expertise',
    lead: 'Tools &',
    emphasis: 'Expertise',
    text: 'A flexible toolkit across moving image, visual identity, and digital design. I choose the right medium for the story rather than forcing every idea into the same format.',
  },
  {
    id: 'collaboration',
    lead: 'Collaboration &',
    emphasis: 'Growth',
    text: [
      { type: 'intro', content: 'I value clear communication, generous feedback, and room to explore. The best work gets better through collaboration—and I keep learning with every project.' },
      { type: 'heading', content: 'Currently Leveling Up' },
      { type: 'item', content: 'Advanced DaVinci Resolve workflows' },
      { type: 'item', content: '3D motion design with Three.js' },
      { type: 'item', content: 'Production-grade React/Next.js applications' },
      { type: 'heading', content: 'Availability' },
      { type: 'item', content: 'Open to freelance projects, creative partnerships, and full-time roles where craft and curiosity meet.' },
    ],
  },
];

export function AboutAccordion() {
  const [openSection, setOpenSection] = useState<string | null>('journey');

  return (
    <section className="details-section section-paper" id="details" aria-label="More about Suraj and his creative practice">
      <div className="details-list" data-stagger>
        {sections.map((section, index) => {
          const isOpen = openSection === section.id;
          const triggerId = `details-trigger-${section.id}`;
          const panelId = `details-panel-${section.id}`;
          return (
            <article className={`details-item ${isOpen ? 'is-open' : ''}`} key={section.id}>
              <button
                className="details-trigger"
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenSection(isOpen ? null : section.id)}
              >
                <span className="details-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span className="details-title"><span>{section.lead} </span><strong>{section.emphasis}</strong></span>
                <ArrowUpRight className="details-arrow" size={24} strokeWidth={1.4} aria-hidden="true" />
              </button>
              <div className="details-panel" id={panelId} role="region" aria-labelledby={triggerId} aria-hidden={!isOpen}>
                <div className="details-panel-inner">
                  {Array.isArray(section.text) ? (
                    section.text.map((block, i) => {
                      if (typeof block === 'string') {
                        return <p key={i} className={block === '' ? 'details-spacer' : ''}>{block}</p>;
                      }
                      switch (block.type) {
                        case 'intro':
                          return <p key={i} className="details-intro">{block.content}</p>;
                        case 'body':
                          return <p key={i} className="details-body">{block.content}</p>;
                        case 'heading':
                          return <p key={i} className="details-subheading">{block.content}</p>;
                        case 'item':
                          return <p key={i} className="details-item-text" dangerouslySetInnerHTML={{ __html: block.content }} />;
                        case 'principles':
                          return (
                            <ul key={i} className="details-principles">
                              {(block.content as string[]).map((principle, pi) => (
                                <li key={pi}>{principle}</li>
                              ))}
                            </ul>
                          );
                        default:
                          return <p key={i}>{block.content}</p>;
                      }
                    })
                  ) : (
                    <p>{section.text}</p>
                  )}
                  {section.id === 'expertise' && (
                    <>
                      <div className="expertise-grid">
                        <div className="expertise-column">
                          <h4 className="expertise-heading">Core Skills</h4>
                          <ul className="details-skills" aria-label="Core skills">
                            {skills.map((skill) => <li key={skill}>{skill}</li>)}
                          </ul>
                        </div>
                        <div className="expertise-column">
                          <h4 className="expertise-heading">Tools & Software</h4>
                          <ul className="details-skills" aria-label="Tools and software">
                            <li>DaVinci Resolve</li>
                            <li>Adobe Premiere Pro</li>
                            <li>After Effects</li>
                            <li>CapCut</li>
                            <li>Figma</li>
                            <li>Canva</li>
                            <li>Affinity Suite</li>
                          </ul>
                        </div>
                        <div className="expertise-column">
                          <h4 className="expertise-heading">Web & Code</h4>
                          <ul className="details-skills" aria-label="Web development tools">
                            <li>Next.js / React</li>
                            <li>TypeScript</li>
                            <li>Tailwind CSS</li>
                            <li>Prisma / PostgreSQL</li>
                            <li>Supabase</li>
                            <li>GSAP / Motion</li>
                          </ul>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
