import { render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { cv as realCv } from '@/content';
import { AboutContact } from './about-contact';
import { AboutExperience } from './about-experience';
import { AboutIntro } from './about-intro';
import { AboutProcess } from './about-process';
import { AboutToolkit } from './about-toolkit';

const cv = vi.hoisted((): typeof realCv => ({}));
vi.mock('@/content', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/content')>()),
  cv,
}));

afterEach(() => {
  delete cv.en;
  delete cv.fr;
});

const accentWords = (container: HTMLElement) =>
  [...container.querySelectorAll('p .text-accent')].map((span) => span.textContent);

describe('AboutIntro', () => {
  it('is a section named by its h1, under the "01 · Who I am" label', () => {
    render(<AboutIntro locale="en" />);
    const section = screen.getByRole('region', {
      name: 'From the first sketch to the last deploy.',
    });
    expect(within(section).getByRole('heading', { level: 1 })).toHaveTextContent(
      'From the first sketch to the last deploy.',
    );
    expect(within(section).getByText('01 · Who I am')).toBeInTheDocument();
  });

  it('highlights the accent words of the three paragraphs', () => {
    const { container } = render(<AboutIntro locale="en" />);
    expect(container.querySelectorAll('p')).toHaveLength(3);
    expect(accentWords(container)).toEqual([
      '42',
      'real projects',
      'teams',
      'production code',
      'public health administration',
      'helping',
      'climbing',
      'coffee',
      'good music',
    ]);
  });

  it('breaks the second paragraph before "I like explaining" on desktop only', () => {
    const { container } = render(<AboutIntro locale="en" />);
    const paragraph = container.querySelectorAll('p')[1];
    const lineBreak = paragraph?.querySelector('br');
    expect(lineBreak).toHaveClass('max-md:hidden');
    expect(lineBreak?.nextSibling?.textContent).toBe(' ');
    expect(paragraph).toHaveTextContent(
      "Luxembourg's public health administration. I like explaining technical choices",
    );
  });

  it('"Let\'s talk" goes to the contact section', () => {
    render(<AboutIntro locale="en" />);
    expect(screen.getByRole('link', { name: "Let's talk" })).toHaveAttribute('href', '#contact');
  });

  it('"Download CV" is a disabled button, out of the tab order, while there is no CV', () => {
    cv.fr = '/cv/cv-fr.pdf';
    render(<AboutIntro locale="en" />);
    const button = screen.getByRole('button', { name: 'Download CV' });
    expect(button).toBeDisabled();
    button.focus();
    expect(button).not.toHaveFocus();
    expect(screen.queryByRole('link', { name: 'Download CV' })).toBeNull();
  });

  it('"Download CV" downloads the CV of the page\'s locale once there is one', () => {
    cv.en = '/cv/cv-en.pdf';
    cv.fr = '/cv/cv-fr.pdf';
    render(<AboutIntro locale="en" />);
    const link = screen.getByRole('link', { name: 'Download CV' });
    expect(link).toHaveAttribute('href', '/cv/cv-en.pdf');
    expect(link).toHaveAttribute('download', 'Victor-Algranti-CV-EN.pdf');
    expect(screen.queryByRole('button', { name: 'Download CV' })).toBeNull();
  });

  it('shows the ScanHud, hidden from assistive technology', () => {
    const { container } = render(<AboutIntro locale="en" />);
    expect(
      container.querySelector('svg[viewBox="0 0 400 400"]')?.closest('[aria-hidden="true"]'),
    ).not.toBeNull();
  });

  it('in French', () => {
    const { container } = render(<AboutIntro locale="fr" />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Du premier croquis au dernier déploiement.',
    );
    expect(screen.getByText('01 · Qui je suis')).toBeInTheDocument();
    expect(accentWords(container)).toContain('administration de la santé publique');
    expect(screen.getByRole('link', { name: 'Parlons-en' })).toHaveAttribute('href', '#contact');
    expect(screen.getByRole('button', { name: 'Télécharger mon CV' })).toBeDisabled();
  });

  it('in French, with a CV', () => {
    cv.fr = '/cv/cv-fr.pdf';
    render(<AboutIntro locale="fr" />);
    const link = screen.getByRole('link', { name: 'Télécharger mon CV' });
    expect(link).toHaveAttribute('href', '/cv/cv-fr.pdf');
    expect(link).toHaveAttribute('download', 'Victor-Algranti-CV-FR.pdf');
  });
});

describe('AboutProcess', () => {
  it('is a section named by its h2, under the "02 · How I work" label', () => {
    render(<AboutProcess locale="en" />);
    const section = screen.getByRole('region', { name: 'One step at a time.' });
    expect(within(section).getByText('02 · How I work')).toBeInTheDocument();
  });

  it('lists the steps in order, numbered by position, each titled by an h3', () => {
    render(<AboutProcess locale="en" />);
    const steps = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(steps.map((step) => step.firstElementChild?.textContent)).toEqual(['01', '02', '03']);
    expect(
      steps.map((step) => within(step).getByRole('heading', { level: 3 }).textContent),
    ).toEqual([
      'I listen to your story first.',
      'You watch it take shape.',
      'Never left guessing.',
    ]);
    expect(steps[2]).toHaveTextContent("Regular updates on what's done");
  });

  it('in French', () => {
    render(<AboutProcess locale="fr" />);
    expect(screen.getByRole('region', { name: 'Une étape à la fois.' })).toBeInTheDocument();
    expect(screen.getByText('02 · Ma façon de travailler')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 })[0]).toHaveTextContent(
      "J'écoute d'abord votre histoire.",
    );
  });
});

describe('AboutToolkit', () => {
  it('is a section named by its h2, under the "03 · Toolkit" label', () => {
    render(<AboutToolkit locale="en" />);
    const section = screen.getByRole('region', { name: 'What I build with.' });
    expect(within(section).getByText('03 · Toolkit')).toBeInTheDocument();
  });

  it('lists every technology under its column title', () => {
    const { container } = render(<AboutToolkit locale="en" />);
    expect(
      screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent),
    ).toEqual(['Languages', 'Frontend', 'Backend', 'Infra']);
    const infra = container.querySelector('[data-anchor="toolkit-infra"]');
    expect(
      [...(infra?.querySelectorAll('li') ?? [])].map((item) => item.firstChild?.textContent),
    ).toEqual(['Docker', 'PostgreSQL', 'Git providers CI/CD', 'Vercel']);
  });

  it('only the most used technologies are focusable, each described by its own tooltip', () => {
    const { container } = render(<AboutToolkit locale="en" />);
    const mostUsed = screen
      .getAllByRole('listitem')
      .filter((item) => item.hasAttribute('tabindex'));
    expect(mostUsed.map((item) => item.getAttribute('aria-label'))).toEqual([
      'TypeScript, my daily driver',
      'C#, a core language',
      'Angular, my main frontend framework',
      '.NET, my go-to backend',
      'Docker, used on every project',
      'PostgreSQL, my default database',
    ]);
    expect(mostUsed[1]).toHaveAccessibleDescription(
      'Strongly typed, structured backends I know inside out.',
    );
    const tooltipIds = [...container.querySelectorAll('[role="tooltip"]')].map(({ id }) => id);
    expect(mostUsed.map((item) => item.getAttribute('aria-describedby'))).toEqual(tooltipIds);
    expect(new Set(tooltipIds).size).toBe(mostUsed.length);
  });

  it('in French', () => {
    render(<AboutToolkit locale="fr" />);
    expect(screen.getByRole('region', { name: 'Avec quoi je construis.' })).toBeInTheDocument();
    expect(screen.getByText('03 · Outils')).toBeInTheDocument();
    expect(screen.getByLabelText('Docker, sur chaque projet')).toHaveAccessibleDescription(
      'Tout ce que je livre tourne dans des conteneurs, du développement local au déploiement.',
    );
  });
});

describe('AboutExperience', () => {
  const dates = () =>
    screen.getAllByRole('listitem').map((entry) => entry.firstElementChild?.textContent);

  it('is a section named by its h2, under the "04 · Experience" label', () => {
    render(<AboutExperience locale="en" />);
    const section = screen.getByRole('region', { name: "Where I've built so far." });
    expect(within(section).getByText('04 · Experience')).toBeInTheDocument();
  });

  it('lists the entries in order: dates, role and organization, summary', () => {
    const { container } = render(<AboutExperience locale="en" />);
    expect(dates()).toEqual(['04/2026 - 09/2026', '02/2024 - present', '07/2024 - 07/2026']);
    expect(
      screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent),
    ).toEqual([
      'Fullstack developer intern · Direction de la santé, Luxembourg',
      'Software engineering student · 42 Luxembourg',
      'Event manager · 42 Luxembourg Student Association',
    ]);
    expect(accentWords(container)).toEqual([
      'Angular',
      '.NET',
      'web apps',
      'low-level',
      '20+',
      '150',
    ]);
  });

  it('in French', () => {
    render(<AboutExperience locale="fr" />);
    expect(
      screen.getByRole('region', { name: "Là où j'ai construit jusqu'ici." }),
    ).toBeInTheDocument();
    expect(dates()).toEqual(['04/2026 - 09/2026', '02/2024 - présent', '07/2024 - 07/2026']);
  });

  it('quotes the supervisor under the internship, the mark hidden from screen readers', () => {
    render(<AboutExperience locale="en" />);
    const [internship, ...others] = screen.getAllByRole('listitem');
    if (!internship) throw new Error('no entries');
    const figure = within(internship).getByRole('figure');
    expect(within(figure).getByRole('blockquote')).toHaveTextContent(
      /^Victor made a real contribution to the team,/,
    );
    expect(figure.querySelector('[aria-hidden="true"]')).toHaveTextContent('“');
    expect(
      [...(figure.querySelector('figcaption')?.children ?? [])].map((line) => line.textContent),
    ).toEqual([
      'Supervisor',
      'Damien Heckler',
      'Fullstack Developer .Net/Angular · Direction de la santé',
    ]);
    expect(figure.querySelector('blockquote + span')).toHaveTextContent('Translated from French');
    for (const entry of others) expect(within(entry).queryByRole('figure')).toBeNull();
  });

  it('in French, the original quote has no translation note', () => {
    render(<AboutExperience locale="fr" />);
    expect(screen.getByRole('figure').querySelector('blockquote + span')).toBeNull();
    const caption = screen.getByRole('figure').querySelector('figcaption');
    expect([...(caption?.children ?? [])].map((line) => line.textContent)).toEqual([
      'Responsable de stage',
      'Damien Heckler',
      'Développeur Fullstack .Net/Angular · Direction de la santé',
    ]);
  });
});

describe('AboutContact', () => {
  const channels = () =>
    within(screen.getByRole('list'))
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]);

  it('is the #contact section, named by its h2, under the "05 · Let\'s talk" label', () => {
    const { container } = render(<AboutContact locale="en" />);
    const section = screen.getByRole('region', { name: 'Tell me what you need.' });
    expect(section).toHaveAttribute('id', 'contact');
    expect(within(section).getByText("05 · Let's talk")).toBeInTheDocument();
    expect(container.querySelector('h2 .text-accent')).toHaveTextContent('need');
  });

  it('shows the availability card', () => {
    render(<AboutContact locale="en" />);
    expect(screen.getByRole('heading', { level: 3, name: 'Open to work' })).toBeInTheDocument();
  });

  it('the address and "Write an email" both write to it', () => {
    render(<AboutContact locale="en" />);
    for (const name of ['victoralgranti@icloud.com', 'Write an email']) {
      expect(screen.getByRole('link', { name })).toHaveAttribute(
        'href',
        'mailto:victoralgranti@icloud.com',
      );
    }
    expect(screen.getByRole('button', { name: 'Copy address' })).toBeEnabled();
  });

  it('lists the other channels, numbered by position', () => {
    render(<AboutContact locale="en" />);
    expect(channels()).toEqual([
      ['01LinkedIn/in/victor-algranti', 'https://www.linkedin.com/in/victor-algranti'],
      ['02GitHub@neutrou', 'https://github.com/neutrou'],
      [
        '03Grab a coffeeIn person · Luxembourg',
        'mailto:victoralgranti@icloud.com?subject=Coffee%3F',
      ],
    ]);
  });

  it('in French', () => {
    render(<AboutContact locale="fr" />);
    expect(
      screen.getByRole('region', { name: 'Dites-moi ce dont vous avez besoin.' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: "Copier l'adresse" })).toBeInTheDocument();
    expect(channels()[2]).toEqual([
      '03Prendre un caféEn personne · Luxembourg',
      'mailto:victoralgranti@icloud.com?subject=Un%20caf%C3%A9%20%3F',
    ]);
  });
});
