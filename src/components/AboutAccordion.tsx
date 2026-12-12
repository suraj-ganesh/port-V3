import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { skills } from '../data/content';

const sections = [
  {
    id: 'journey',
    lead: 'My',
    emphasis: 'Journey',
    text: 'My work moves between motion, graphic design, and digital experiences—different ways of turning an idea into something clear, thoughtful, and memorable.',
  },
  {
    id: 'philosophy',
    lead: 'Design',
    emphasis: 'Philosophy',
    text: 'Start with the idea. Find the simplest visual language that gives it character, then make each detail feel considered, useful, and human.',
  },
  {
    id: 'expertise',
    lead: 'Tools &',
    emphasis: 'Expertise',
    text: 'A flexible skill set across moving image, visual identity, and digital design. I choose the right medium for the story rather than forcing every idea into the same format.',
  },
  {
    id: 'collaboration',
    lead: 'Collaboration &',
    emphasis: 'Growth',
    text: 'I value clear communication, generous feedback, and room to explore. The best work gets better through collaboration—and I keep learning with every project.',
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
                  <p>{section.text}</p>
                  {section.id === 'expertise' && (
                    <ul className="details-skills" aria-label="Areas of expertise">
                      {skills.map((skill) => <li key={skill}>{skill}</li>)}
                    </ul>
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
