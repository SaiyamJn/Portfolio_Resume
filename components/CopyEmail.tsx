'use client';

import { useState } from 'react';

export function CopyEmail({ email }: { email: string }) {
  const [said, setSaid] = useState('Copy the address');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setSaid('Copied');
    } catch {
      setSaid('Selected');
      getSelection()?.selectAllChildren(document.getElementById('email')!);
    }
    setTimeout(() => setSaid('Copy the address'), 2200);
  };
  return (
    <button className="button" onClick={copy}>
      <span aria-live="polite">{said}</span>
    </button>
  );
}
