import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Briefcase, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePortfolio } from '../context/PortfolioContext';
import { getLocalized } from '../utils/formatters';
import { SeoHead } from '../components/SeoHead';
import { RevealBlock } from '../components/MotionPrimitives';

export const AboutPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { profile, settings } = usePortfolio();

  return (
    <>
      <SeoHead
        title={`${t.about.title} — ${getLocalized(profile.fullName, lang)}`}
        description={getLocalized(profile.biography, lang)}
        image={profile.aboutImageUrl || profile.profileImageUrl}
      />

      <section className="ed-subpage-hero">
        <div className="ed-container">
          <p className="ed-eyebrow">{t.about.eyebrow}</p>
          <h1 className="ed-subpage-title">{getLocalized(profile.fullName, lang)}</h1>
          <p className="ed-subpage-subtitle">{getLocalized(profile.professionalTitle, lang)}</p>
        </div>
      </section>

      <section className="ed-section">
        <div className="ed-container">
          <RevealBlock>
            <div className="ed-about-split">
              <figure className="ed-about-portrait-frame">
                <img
                  src={profile.aboutImageUrl || profile.profileImageUrl}
                  alt={getLocalized(profile.fullName, lang)}
                  referrerPolicy="no-referrer"
                />
              </figure>

              <div className="ed-about-narrative">
                <p className="ed-eyebrow">{t.about.journeyTitle}</p>
                <h2 className="ed-about-lead">{getLocalized(profile.biography, lang)}</h2>
                <p className="ed-about-body">{getLocalized(profile.detailedJourney, lang)}</p>

                <div className="ed-about-meta-row">
                  <span>
                    <MapPin size={15} color="var(--color-accent)" />
                    {getLocalized(profile.location, lang)}
                  </span>
                  <span className="tabular-nums">
                    <Briefcase size={15} color="var(--color-accent)" />
                    {profile.yearsOfExperience}+ {t.hero.yearsExp}
                  </span>
                </div>

                <div className="ed-hero-cta-row">
                  <Link to="/portfolio" className="btn-editorial">
                    <span>{t.about.portfolioBtn}</span>
                    <ArrowUpRight size={16} />
                  </Link>
                  <Link to="/contact" className="editorial-text-link">
                    <span>{t.about.contactBtn}</span>
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>
            </div>
          </RevealBlock>

          <div className="ed-open-divider" />

          <div className="ed-studio-columns">
            <RevealBlock>
              <h3 className="ed-column-heading">{t.about.skillsTitle}</h3>
              <div className="ed-skill-list">
                {profile.skills.map((skill) => (
                  <div key={skill.id} className="ed-skill-row">
                    <div className="ed-skill-labels">
                      <span>{getLocalized(skill.name, lang)}</span>
                      <span className="tabular-nums">{skill.level}%</span>
                    </div>
                    <div className="ed-skill-bar">
                      <div className="ed-skill-bar-fill" style={{ width: `${skill.level}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </RevealBlock>

            <RevealBlock delay={0.08}>
              <h3 className="ed-column-heading">{t.about.softwareTitle}</h3>
              <div className="ed-toolkit-rows">
                {profile.software.map((sw) => (
                  <div key={sw.id} className="ed-toolkit-row">
                    <div>
                      <span className="ed-toolkit-name">{sw.name}</span>
                      <span className="ed-toolkit-cat">{getLocalized(sw.category, lang)}</span>
                    </div>
                    <span className="ed-toolkit-pct tabular-nums">{sw.level}%</span>
                  </div>
                ))}
              </div>
            </RevealBlock>
          </div>

          <div className="ed-open-divider" />

          <div className="ed-studio-columns">
            <RevealBlock>
              <h3 className="ed-column-heading">{t.about.experienceTitle}</h3>
              <div className="ed-timeline-list">
                {profile.experience.map((exp) => (
                  <div key={exp.id} className="ed-timeline-item">
                    <div className="ed-timeline-head">
                      <strong>{getLocalized(exp.role, lang)}</strong>
                      <span className="ed-timeline-period tabular-nums">{exp.period}</span>
                    </div>
                    <div className="ed-timeline-org">{getLocalized(exp.organization, lang)}</div>
                    <p className="ed-timeline-desc">{getLocalized(exp.description, lang)}</p>
                  </div>
                ))}
              </div>
            </RevealBlock>

            <RevealBlock delay={0.08}>
              <h3 className="ed-column-heading">{t.about.achievementsTitle}</h3>
              <div className="ed-timeline-list">
                {profile.achievements.map((ach) => (
                  <div key={ach.id} className="ed-timeline-item">
                    <div className="ed-timeline-head">
                      <strong>{getLocalized(ach.title, lang)}</strong>
                      <span className="ed-timeline-period tabular-nums">{ach.year}</span>
                    </div>
                    <p className="ed-timeline-desc">{getLocalized(ach.description, lang)}</p>
                  </div>
                ))}
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      <div style={{ display: 'none' }}>{getLocalized(settings.siteTitle, lang)}</div>
    </>
  );
};
