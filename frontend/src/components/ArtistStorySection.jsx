import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Clapperboard, Mic2, Music, Sparkles, UserCheck } from 'lucide-react';

const CHAPTERS = [
  {
    index: '01 / VISION',
    role: 'Director',
    title: 'The Architect of Frame & Pace',
    copy: 'Every unforgettable film begins in the director’s mind—balancing light, shadow, silence, and tension across every frame.',
    image: '/images/role-director.jpg',
    icon: Clapperboard,
    cta: 'Explore Directors',
    filterLink: '/discover?sort=rating_desc'
  },
  {
    index: '02 / PRESENCE',
    role: 'Actor',
    title: 'Commanding the Midnight Frame',
    copy: 'From noir thrillers to sweeping epics, lead actors anchor the emotional gravity of cinema through subtle expression and voice.',
    image: '/images/role-actor.jpg',
    icon: UserCheck,
    cta: 'Explore Lead Actors',
    filterLink: '/discover?sort=rating_desc'
  },
  {
    index: '03 / GRACE',
    role: 'Actress',
    title: 'Spotlight on Nuance & Depth',
    copy: 'Transforming scripts into living human truth, leading actresses bring vulnerability, strength, and timeless poise to the screen.',
    image: '/images/role-actress.jpg',
    icon: Sparkles,
    cta: 'Explore Actresses',
    filterLink: '/discover?sort=rating_desc'
  },
  {
    index: '04 / SCORE',
    role: 'Musician',
    title: 'Scoring the Unspoken Emotion',
    copy: 'Before a single word is spoken, orchestral motifs and analog textures tell the audience how to feel.',
    image: '/images/role-musician.jpg',
    icon: Music,
    cta: 'Explore Film Scores',
    filterLink: '/discover?sort=rating_desc'
  },
  {
    index: '05 / VOICE',
    role: 'Singer',
    title: 'Echoes That Outlive the Credits',
    copy: 'Playback vocalists weave melody into memory, turning pivotal scenes into cultural anthems.',
    image: '/images/role-singer.jpg',
    icon: Mic2,
    cta: 'Explore Musicals',
    filterLink: '/discover?genre=Musical'
  }
];

function StoryChapter({ chapter, idx, artistsByType }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start']
  });

  const y = useTransform(scrollYProgress, [0, 1], [28, -28]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.96, 1.02, 0.98]);
  const Icon = chapter.icon;

  const sampleArtists = (artistsByType?.[chapter.role] || []).slice(0, 4);

  return (
    <motion.div
      ref={ref}
      className={`story-chapter ${idx % 2 === 1 ? 'reverse' : ''}`}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55 }}
    >
      <motion.div className="story-media" style={{ scale }}>
        <motion.img
          src={chapter.image}
          alt={`${chapter.role} — ${chapter.title}`}
          style={{ y }}
          loading="lazy"
        />
      </motion.div>

      <div className="story-content">
        <div className="story-index">{chapter.index}</div>
        <div className="eyebrow" style={{ marginBottom: '0.5rem' }}>
          <Icon size={14} /> {chapter.role} Craft
        </div>
        <h3 className="story-role-title">{chapter.title}</h3>
        <p className="story-copy">{chapter.copy}</p>

        {sampleArtists.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1.3rem' }}>
            {sampleArtists.map((artist) => (
              <Link
                key={artist.artist_id}
                to={`/discover?${chapter.role.toLowerCase()}=${encodeURIComponent(artist.artist_name)}`}
                className="genre-pill"
                style={{ borderColor: 'var(--border-gold)', color: 'var(--gold-light)' }}
              >
                {artist.artist_name}
              </Link>
            ))}
          </div>
        )}

        <Link to={chapter.filterLink} className="btn btn-ghost btn-sm">
          {chapter.cta} <ArrowRight size={15} />
        </Link>
      </div>
    </motion.div>
  );
}

export default function ArtistStorySection({ artistsByType }) {
  return (
    <section className="story-section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="eyebrow">
              <Sparkles size={14} /> Behind the Reel
            </span>
            <h2 className="display-title section-title">The Five Crafts of Cinema</h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '42ch', fontSize: '0.92rem' }}>
            Scroll through the five relational artist roles stored in CineMatch, and jump straight into films by any creator.
          </p>
        </div>

        <div className="story-stack">
          {CHAPTERS.map((chapter, idx) => (
            <StoryChapter
              key={chapter.role}
              chapter={chapter}
              idx={idx}
              artistsByType={artistsByType}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
