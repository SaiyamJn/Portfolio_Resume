/** The S from the front page, small. The same drawing as app/icon.svg. */
export function Mark() {
  return (
    <svg viewBox="16 10 32 44" aria-hidden="true" fill="none" strokeWidth="7.5" strokeLinecap="round">
      {['violet', 'coral', 'vermilion', 'amber', 'mint'].map((ink, i) => (
        <path key={ink} stroke={`var(--${ink})`} pathLength="100" strokeDasharray={`${100 - i * 20} 200`} strokeDashoffset="0" d="M20.5 41.5c1.5 5 6 8 11.5 8 6.5 0 11.5-3.8 11.5-9s-4.5-7.5-11.5-8.5-11.5-3.3-11.5-8.5 5-9 11.5-9c5.5 0 10 3 11.5 8" />
      ))}
    </svg>
  );
}
