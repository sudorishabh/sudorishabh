/** The five-colour rule used above footers and in the résumé. */
export function SpectrumBar({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden='true'
      className={`grid h-[3px] grid-cols-5 gap-[3px] ${className}`}>
      <span className='rounded-[3px] bg-c1' />
      <span className='rounded-[3px] bg-c2' />
      <span className='rounded-[3px] bg-c3' />
      <span className='rounded-[3px] bg-c4' />
      <span className='rounded-[3px] bg-c5' />
    </div>
  );
}
