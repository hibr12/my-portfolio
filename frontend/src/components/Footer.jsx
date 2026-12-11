import { memo } from 'react';
import { useData } from '../context/DataContext.jsx';
import { useInView } from '../hooks/useInView.js';

const iconPaths = {
  github: 'M9 20v-3c-4 1-4-2-6-2m12 5v-3c0-1-.3-1.8-1-2.3 3-.3 5-1.7 5-5A4 4 0 0 0 18 7c.1-.4.4-1.7-.2-3 0 0-1 0-3 1.3a11 11 0 0 0-5.6 0C7.2 4 6.2 4 6.2 4c-.6 1.3-.3 2.6-.2 3a4 4 0 0 0-1 2.7c0 3.3 2 4.7 5 5-.7.5-1 1.3-1 2.3',
  linkedin: 'M5 10v9m0-14v.2M10 19v-9m0 4a3.5 3.5 0 0 1 7 0v5',
  youtube: 'M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z M10 9l5 3-5 3Z',
  telegram: 'M21 4 3 11l6 2 3 6 9-15ZM9 13l12-9',
  email: 'M3 6h18v12H3Z M3 7l9 6 9-6',
  twitter: 'M4 4h4l12 16h-4L4 4Zm0 16 7-8m2 0 7-8',
  phone: 'M7 3H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-3l-5-2-2 2a13 13 0 0 1-7-7l2-2-2-5Z',
};

function FooterIcon({ name }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={iconPaths[name]} />
    </svg>
  );
}

const Footer = memo(function Footer() {
  const { settings } = useData();
  const { footer, social, contact } = settings;
  const [ref, isInView] = useInView({ threshold: 0.1 });

  return (
    <footer ref={ref} className={`footer reveal-slide-up reveal-delay-1 ${isInView ? 'is-visible' : ''}`} role="contentinfo">
      <div>
        <strong>{footer.name}</strong>
        <p>{footer.title}</p>
        <p>{footer.subtitle}</p>
      </div>
      <div className="footer__links" aria-label="Social links">
        {social.github && (
          <a href={social.github} target="_blank" rel="noopener noreferrer">
            <FooterIcon name="github" />
            GitHub
          </a>
        )}
        <a href="https://www.linkedin.com/in/hibru-yitayew-8a9607401/" target="_blank" rel="noopener noreferrer">
          <FooterIcon name="linkedin" />
          LinkedIn
        </a>
        <a href="https://www.youtube.com/@hibru-w1v7t" target="_blank" rel="noopener noreferrer">
          <FooterIcon name="youtube" />
          YouTube
        </a>
        <a href="https://t.me/hibrtech" target="_blank" rel="noopener noreferrer">
          <FooterIcon name="telegram" />
          Telegram
        </a>
        <a href="mailto:hibruyitayew96@gmail.com">
          <FooterIcon name="email" />
          Email
        </a>
        {social.twitter && (
          <a href={social.twitter} target="_blank" rel="noopener noreferrer">
            <FooterIcon name="twitter" />
            Twitter
          </a>
        )}
        {contact.phone && (
          <a href={`tel:${contact.phone.replace(/\s/g, '')}`}>
            <FooterIcon name="phone" />
            {contact.phone}
          </a>
        )}
      </div>
      <p>Copyright &copy; {new Date().getFullYear()} {footer.name}. All rights reserved.</p>
    </footer>
  );
});

export default Footer;
