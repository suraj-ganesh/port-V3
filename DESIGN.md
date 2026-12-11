# Stitch Design System: Suraj Ganesh Portfolio

## 1. Visual Theme and Atmosphere

Design a personal creative portfolio with an editorial art-direction feel: crisp, tactile, spacious, and quietly playful. The page combines restrained typography, a central 3D character, fine orbital lines, and small handwritten annotations. It should feel like a designer's printed portfolio translated into a responsive website, not a generic agency template.

- Visual variance: 7/10, with asymmetrical hero labels and deliberate whitespace.
- Motion: 5/10, using interaction feedback and short reveals rather than constant motion.
- Density: 3/10, with generous space around work samples and readable project details.
- Preserve the warm off-white canvas, charcoal text, vermilion accent, and current portfolio content.

## 2. Color Palette and Roles

- **Paper** (`#F5F5F2`): main page canvas and background.
- **Clean White** (`#FFFFFF`): header, image mats, and light content surfaces.
- **Ink** (`#171717`): primary text and dark work surfaces.
- **Soft Ink** (`#696660`): supporting copy, captions, and metadata.
- **Hairline** (`rgba(17, 17, 17, 0.12)`): separators and understated structure.
- **Vermilion** (`#C40002`): the sole interface accent for active states, small highlights, and focus rings.
- **Moss** (`#527A61`): reserved for the existing website-project category surface and semantic status, not a competing page accent.

Keep the palette consistent across the page. Avoid pure-black blocks, neon, purple gradients, and decorative color changes between sections.

## 3. Typography

- **Display:** Nura, regular to medium weight. Use confident scale and modest tracking; avoid heavy black weights.
- **Interface and body:** Montserrat, regular to medium weight. Use it for navigation, buttons, captions, project metadata, and supporting text.
- **Handwritten notes:** Caveat, sparingly, for short personal annotations only.
- Keep paragraphs short and comfortably readable. Use small uppercase labels only for actual navigation, categories, or metadata.
- Do not substitute generic display fonts, default to Inter, or mix in decorative serif type.

## 4. Core Page Composition

### Landing hero

On desktop, use a slim fixed header with the supplied mark on the left and a one-line About, Work, and Contact navigation on the right. Beneath it, create a near-viewport-height hero:

```text
                         VIDEO

       GRAPHICS     [interactive 3D portrait]     WEBSITE
```

Keep the portrait centered in its own visual zone. Place the service labels around it without covering the face or body. Use the existing fine orbit arcs as quiet framing, not as a dense grid. Keep social links and the small craft line near the lower edge, clear of the character.

Keep the character's torso still. Pointer position turns the existing neck and head bones with restrained easing; the original eye texture follows the gaze through a small UV offset. The character also breathes gently, shifts its shoulders and torso, and moves through GSAP ScrollTrigger keyframes between the Hero, About, Work, Details, and Contact sections. Drag and arrow keys offer the same face-focused control. Do not add eye overlays or rotate the whole character. The head and neck return to neutral when the pointer leaves.

### Selected work

Present work with the current category tabs and project-specific artwork. Let each project retain its source aspect ratio: vertical video remains 9:16, graphic work 3:4, and websites use their supplied image proportions. Open the selected work in a focused detail view without stretching or cropping it.

### About and contact

Use the existing paper-like portrait treatment and accordion sections for personal details. Keep contact copy direct, with a clear email action and a simple, labeled form. Retain the same palette and type pairings throughout.

## 5. Component Styling

- **Navigation:** transparent off-white surface with a subtle divider. Links remain small, legible, and single-line.
- **Primary actions:** charcoal or vermilion treatment with readable contrast and a tactile pressed state. Avoid glow effects.
- **Project tabs:** clear selected state; keep moss restricted to the website category.
- **Project media:** real portfolio assets only. Preserve their original proportions in both previews and expanded views.
- **Portrait:** use the provided GLB as the hero visual. Keep the original raster portrait as the loading or WebGL fallback.
- **Focus states:** visible vermilion outline with sufficient separation from the focused control.

## 6. Layout and Responsive Behavior

- Use a centered content width near 1240px, with fluid page gutters.
- Maintain clear, separate zones for the header, hero labels, character, and footer details.
- Below 720px, keep the same identity but move the service labels above and beside the centered portrait; prevent label collisions and horizontal overflow.
- Collapse multi-column work and About layouts to one column on narrow screens.
- Keep interactive touch targets at least 44px where practical.
- Reserve the hero's space before the model loads so the page does not jump.

## 7. Motion and Interaction

- Use brief opacity and transform transitions for entry and selection feedback.
- Rotate the existing neck and head bones toward the pointer with restrained easing. Move the original eye texture in a small restrained region, add subtle shoulder and torso response, and use a gentle breathing loop. Keep one fixed R3F canvas in the viewport and drive a section-aware scroll path with GSAP ScrollTrigger. Recalculate on resize, image load, and font readiness. Never add eye overlays, rotate the entire character, or add an idle spin.
- Respect `prefers-reduced-motion` by removing easing and nonessential reveal motion.
- Keep all continuous updates out of React render state and avoid layout-property animation.

## 8. Stitch Screen Prompt

Create a responsive desktop-and-mobile portfolio landing page for Suraj Ganesh, a video editor and motion designer. Match a refined editorial portfolio with a warm off-white paper canvas (`#F5F5F2`), charcoal text (`#171717`), one vermilion accent (`#C40002`), Nura display typography, and Montserrat for interface text. Use a slim header, then a spacious hero with VIDEO centered near the top, GRAPHICS on the left, WEBSITE on the right, and a large interactive 3D character centered between them. Keep all labels clear of the character. Frame the hero with a few fine red orbit arcs and quiet handwritten notes. Keep the torso still while the rigged neck and head subtly follow pointer direction; the eyes follow naturally with the head. Continue with a selected-work section using category tabs and real project images in their original aspect ratios, followed by a paper-textured About section and a direct Contact section. Keep the composition airy and asymmetric, preserve strong text contrast, and make the narrow-screen layout intentional. Do not add generic feature cards, gradients, neon, stock dashboards, fake project screenshots, or scroll prompts.

## 9. Avoid

- Rotating the whole character when the user moves the pointer.
- Generic three-equal-card feature rows or fake project screenshots.
- Cropping vertical video or graphic artwork into landscape frames.
- Heavy headline weights, tiny low-contrast body text, or overlapping hero labels.
- Continuous decorative motion, custom cursors, neon effects, and filler scroll cues.
