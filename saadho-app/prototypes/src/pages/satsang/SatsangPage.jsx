import { useCallback, useState } from 'react';
import { Drawer } from '../../components/Drawer.jsx';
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
import './satsang.css';

/** Satsang page, the state outside Sunday 7:30–10:00 AM IST. */
export function SatsangPage({ now }) {
  const sessions = upcomingSatsangs(now, 4);
  const next = sessions[0];
  const status = sessionStatus(next, now);
  const ref = useReveal();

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
    <main id="main" ref={ref}>
      <Hero next={next} following={sessions[1]} status={status} now={now} onJoin={onJoin} />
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
