'use client';

import { useState } from 'react';
import s from './sections.module.css';

export function CopyEmail({ email }: { email: string }) {
  const [said, setSaid] = useState('Copy');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setSaid('Copied');
    } catch {
      setSaid('Selected');
      getSelection()?.selectAllChildren(document.getElementById('email')!);
    }
    setTimeout(() => setSaid('Copy'), 2200);
  };
  return (
    <p className={s.email}>
      <a id="email" href={`mailto:${email}`}>{email}</a>
      <button className="button" onClick={copy} aria-label={`${said} email address`}>
        <span aria-live="polite">{said}</span>
      </button>
    </p>
  );
}
