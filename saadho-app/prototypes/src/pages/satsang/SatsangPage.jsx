import { useCallback, useState } from 'react';
import { Drawer } from '../../components/Drawer.jsx';
import { useHimalayaBackdrop } from '../../components/backdrop/useHimalayaBackdrop.js';
import { RegisterForm } from '../../components/satsang/RegisterForm.jsx';
import { useReveal } from '../../lib/hooks.js';
import { sessionStatus, upcomingSatsangs } from '../../lib/satsang.js';
import { register } from './content.js';
import { Hero } from './Hero.jsx';
import { Intro } from './Intro.jsx';
import { Transmission } from './Transmission.jsx';
import { LiveSatsangs } from './LiveSatsangs.jsx';
import { ForEveryone } from './ForEveryone.jsx';
import { Testimonials } from './Testimonials.jsx';
import { JoinSection } from './JoinSection.jsx';
import './satsang-page.css';

/**
 * Satsang page, the state outside Sunday 7:30–10:00 AM IST.
 * backdrop: 'paper' (the page's own paper and sand) | 'mountains' (the page sits in the
 *   Himalayas, useHimalayaBackdrop: its sections open to the air, the hero's photo
 *   dissolves into it, and the page ends at dusk above the ashram). Each section's CSS
 *   follows data-backdrop on <main>.
 * dusk: with the mountains, the evening the page ends in ('warm' | 'alpenglow').
 */
export function SatsangPage({ now, backdrop = 'paper', dusk = 'warm' }) {
  const sessions = upcomingSatsangs(now, 4);
  const next = sessions[0];
  const status = sessionStatus(next, now);
  const ref = useReveal();
  const mountains = backdrop === 'mountains';
  // Softened a little mid-page (veil), so the words read over the ranges
  useHimalayaBackdrop(mountains ? { dusk, veil: 0.4 } : null);

  const [registerOpen, setRegisterOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);

  // Before the doors open, "Join" registers you for the link.
  // From 7:30 AM IST on Sunday it goes straight to the Live Satsang page.
  const onJoin = useCallback(() => {
    if (status === 'upcoming') {
      setFormKey((k) => k + 1);
      setRegisterOpen(true);
    } else {
      window.location.hash = '#/satsang/live';
    }
  }, [status]);

  const closeRegister = useCallback(() => setRegisterOpen(false), []);

  return (
    <main id="main" className="satsang-page" ref={ref} data-backdrop={backdrop}>
      <Hero
        next={next}
        following={sessions[1]}
        status={status}
        now={now}
        onJoin={onJoin}
        tone={mountains ? 'mist' : 'dark'}
      />
      <Intro />
      <Transmission />
      <LiveSatsangs />
      <ForEveryone />
      <Testimonials />
      <JoinSection sessions={sessions} status={status} onJoin={onJoin} />

      <Drawer open={registerOpen} onClose={closeRegister} title={register.title} labelledBy="register-title">
        <RegisterForm key={formKey} intro={register.intro} session={next} onDone={closeRegister} />
      </Drawer>
    </main>
  );
}
