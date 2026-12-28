import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BrushMarks } from '#components/brushed/BrushMarks.jsx';

/**
 * A stroke of ochre under each line of an article's title, which is the built page's own (articles/ArticleHead.jsx): in it, so that they go with it
 * where it gives way. They are laid once the title has come.
 */
export function TitleMarks() {
  const [title, setTitle] = useState(null);
  const [laid, setLaid] = useState(false);
  useEffect(() => {
    const own = document.querySelector('.article-head__title');
    setTitle(own);
    Promise.allSettled(own.getAnimations().map((one) => one.finished)).then(() => setLaid(true));
  }, []);
  return title && createPortal(<BrushMarks kind="title" laid={laid} />, title);
}
