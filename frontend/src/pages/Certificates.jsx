import { memo, useEffect, useMemo, useRef, useState } from 'react';
import SectionHeading from '../components/SectionHeading.jsx';
import { useData } from '../context/DataContext.jsx';
import { useInView } from '../hooks/useInView.js';

const certificateDate = new Intl.DateTimeFormat('en', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

function IssuedDate({ certificate }) {
  return certificate.issuedOn
    ? <time dateTime={certificate.issuedOn}>{certificateDate.format(new Date(certificate.issuedOn))}</time>
    : certificate.year;
}

const Certificates = memo(function Certificates() {
  const { certificates } = useData();
  const [activeCertificate, setActiveCertificate] = useState(null);
  const [paused, setPaused] = useState(false);
  const [sectionRef, sectionInView] = useInView({ threshold: 0.1 });
  const viewport = useRef(null);
  const dialog = useRef(null);
  const pauseControl = useRef(null);
  const touchingTimeline = useRef(false);
  const milestones = useMemo(() => [...certificates].sort((first, second) =>
    (second.issuedOn || second.year || '').localeCompare(first.issuedOn || first.year || '')
  ), [certificates]);

  useEffect(() => {
    const track = viewport.current;
    if (!track || paused || activeCertificate) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hoverAvailable = window.matchMedia('(hover: hover)');
    let timer;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (!entry.isIntersecting) return;

      timer = setInterval(() => {
        if (reducedMotion.matches || touchingTimeline.current || track.querySelector(':focus-visible') ||
            (hoverAvailable.matches && track.matches(':hover'))) return;
        const end = track.scrollWidth - track.clientWidth;
        if (end > 0) track.scrollLeft = track.scrollLeft >= end - 1 ? 0 : track.scrollLeft + 1;
      }, 40);
    });
    observer.observe(track);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [activeCertificate, paused, milestones.length]);

  useEffect(() => {
    if (activeCertificate && !dialog.current.open) dialog.current.showModal();
  }, [activeCertificate]);

  return (
    <section ref={sectionRef} className={`section section--tinted ${sectionInView ? 'is-visible' : ''}`} id="certificates" aria-labelledby="certificates-heading">
      <SectionHeading eyebrow="Certificates" title="Learning milestones">
        Course completions and awards from my work in software development and networking.
      </SectionHeading>

      {milestones.length > 0 && (
        <>
          <button
            type="button"
            className="certificate-timeline__toggle"
            aria-controls="certificate-timeline"
            ref={pauseControl}
            onClick={() => setPaused(!paused)}
          >
            {paused ? 'Resume timeline' : 'Pause timeline'}
          </button>
          <div
            className="certificate-timeline"
            id="certificate-timeline"
            ref={viewport}
            onPointerDown={(event) => {
              if (event.pointerType === 'touch') touchingTimeline.current = true;
            }}
            onPointerUp={() => { touchingTimeline.current = false; }}
            onPointerCancel={() => { touchingTimeline.current = false; }}
          >
            <ol className="certificate-timeline__track" aria-label="Certificates, newest first">
              {milestones.map((certificate) => (
                <li key={certificate.id || certificate.title}>
                  <button
                    type="button"
                    className="certificate-timeline__card"
                    aria-haspopup="dialog"
                    onClick={() => setActiveCertificate(certificate)}
                  >
                    <span className="certificate-timeline__date"><IssuedDate certificate={certificate} /></span>
                    <span className="certificate-timeline__title">{certificate.title}</span>
                    <span className="certificate-timeline__issuer">{certificate.issuer}</span>
                    {certificate.image && (
                      <span className="certificate-timeline__preview" aria-hidden="true">
                        <img src={certificate.image} alt="" loading="lazy" decoding="async" />
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </>
      )}

      <dialog
        className="certificate-details"
        ref={dialog}
        aria-labelledby="certificate-details-title"
        onClose={() => {
          setActiveCertificate(null);
          if (viewport.current?.querySelector(':focus-visible') && pauseControl.current?.getClientRects().length) {
            pauseControl.current.focus({ preventScroll: true });
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}
      >
        {activeCertificate && (
          <article className="certificate-details__body">
            <button className="certificate-details__close" type="button" onClick={() => dialog.current.close()}>
              Close
            </button>
            <h3 id="certificate-details-title">{activeCertificate.title}</h3>
            <p>{activeCertificate.issuer} · <IssuedDate certificate={activeCertificate} /></p>
            {activeCertificate.description && <p>{activeCertificate.description}</p>}
            {activeCertificate.image && (
              <img src={activeCertificate.image} alt={`${activeCertificate.title} certificate`} />
            )}
          </article>
        )}
      </dialog>
    </section>
  );
});

export default Certificates;
