import HeroBackgroundOGL from '@/components/animations/HeroBackgroundOGL';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, ChatCircle, ShieldCheck, EnvelopeSimple, LinkedinLogo } from '@phosphor-icons/react';
import Balancer from 'react-wrap-balancer';
import ClaraParticles3D from '@/components/animations/ClaraParticles3D';
import NeuralParticleSystem from '@/components/animations/NeuralParticleSystem';

import { useChat } from '@/hooks/useChatStore';
import claraHeroFallback from '@/assets/clara-hero.jpg';
import claraHeroFallback4k from '@/assets/clara-hero-4k.jpg';
import claraHeroPremiumAvif from '@/assets/generated/clara-hero-premium.avif';
import claraHeroPremiumWebp from '@/assets/generated/clara-hero-premium.webp';
import { getUhdDisplaySnapshot, subscribeToUhdDisplay } from '@/lib/displayProfile';
import { SITE_CONTACT_EMAIL, SITE_CONTACT_MAILTO } from '@/lib/site-identity';
import { Link } from 'react-router-dom';

const HERO_MOBILE_QUERY = '(max-width: 1023px)';

function subscribeToHeroViewport(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return () => {};
  }

  const mediaQuery = window.matchMedia(HERO_MOBILE_QUERY);

  if (mediaQuery.addEventListener) {
    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }

  mediaQuery.addListener(onChange);
  return () => mediaQuery.removeListener(onChange);
}

function getHeroViewportSnapshot() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }

  return window.matchMedia(HERO_MOBILE_QUERY).matches;
}

const HeroSection = () => {
  const { openChat } = useChat();
  const prefersReducedMotion = useReducedMotion();
  const heroSectionRef = useRef<HTMLElement>(null);
  const magneticRafRef = useRef<number | null>(null);

  const isHeroMobile = useSyncExternalStore(
    subscribeToHeroViewport,
    getHeroViewportSnapshot,
    getHeroViewportSnapshot
  );
  const isUhdDisplay = useSyncExternalStore(
    subscribeToUhdDisplay,
    getUhdDisplaySnapshot,
    getUhdDisplaySnapshot
  );

  const [heroMode, setHeroMode] = useState<'video' | 'image'>(() => {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('hero') === 'video') {
      return 'video';
    }
    return 'image';
  });

  const useVideoHero = heroMode === 'video' && !isHeroMobile && !prefersReducedMotion;
  const heroPoster = isUhdDisplay ? claraHeroFallback4k : claraHeroFallback;
  const currentVideoSrc = isUhdDisplay ? '/videos/clara-hero-4k.mp4' : '/videos/clara-hero.mp4';
  const shouldAnimate = !prefersReducedMotion;

  const containerVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        staggerChildren: isHeroMobile ? 0.08 : 0.1,
        delayChildren: 0.08,
        duration: 0.72,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.74,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
  };

  const handleMagneticMove = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    if (!shouldAnimate || isHeroMobile || !window.matchMedia('(pointer:fine)').matches) return;

    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    const offsetX = ((event.clientX - (rect.left + rect.width / 2)) / rect.width) * 12;
    const offsetY = ((event.clientY - (rect.top + rect.height / 2)) / rect.height) * 12;

    if (magneticRafRef.current) cancelAnimationFrame(magneticRafRef.current);
    magneticRafRef.current = requestAnimationFrame(() => {
      target.style.setProperty('--magnetic-x', `${offsetX.toFixed(2)}px`);
      target.style.setProperty('--magnetic-y', `${offsetY.toFixed(2)}px`);
    });
  }, [isHeroMobile, shouldAnimate]);

  const handleMagneticLeave = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    const target = event.currentTarget;
    target.style.setProperty('--magnetic-x', '0px');
    target.style.setProperty('--magnetic-y', '0px');
  }, []);

  useEffect(() => {
    return () => {
      if (magneticRafRef.current) cancelAnimationFrame(magneticRafRef.current);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const textParallaxY = useTransform(scrollYProgress, [0, 1], [0, 24]);
  const mediaParallaxY = useTransform(scrollYProgress, [0, 1], [0, 56]);

  return (
    <section ref={heroSectionRef} className="clara-hero">
      <div className="hero-base-layer" aria-hidden="true">
        <div className="hero-energy-glow" />
        <div className="cinematic-noise" />
        <div className="scanline" />
        {!isHeroMobile && <NeuralParticleSystem />}
      </div>

      <div className="hero-shell" data-hero-mode={heroMode}>
        {/* Full-bleed image behind everything */}
        <div className="hero-media-stage" aria-hidden="true">
          <div className="hero-media-backplate" />
          <motion.div
            className="hero-media-motion"
            initial={shouldAnimate && !isHeroMobile ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={shouldAnimate ? { duration: 1.08, ease: [0.16, 1, 0.3, 1] } : { duration: 0 }}
            style={shouldAnimate && !isHeroMobile ? { y: mediaParallaxY } : undefined}
          >
            {!isHeroMobile && <HeroBackgroundOGL />}
            <div className="hero-video-shell absolute inset-0 z-10">
              {useVideoHero ? (
                <video
                  src={currentVideoSrc}
                  poster={heroPoster}
                  autoPlay
                  disablePictureInPicture
                  loop
                  muted
                  playsInline
                  className="hero-clara-video w-full h-full object-cover object-right opacity-90"
                />
              ) : (
                <picture className="hero-clara-video w-full h-full block">
                  <source srcSet={claraHeroPremiumAvif} type="image/avif" />
                  <source srcSet={claraHeroPremiumWebp} type="image/webp" />
                  <img
                    src={heroPoster}
                    alt="CLARA IA Avatar"
                    className="w-full h-full object-cover object-right"
                    fetchPriority="high"
                  />
                </picture>
              )}
              <div className="hero-video-vignette absolute inset-0" aria-hidden="true" />
              <div className="hero-video-frame absolute inset-0 shadow-[inset_0_0_60px_rgba(0,0,0,0.4)]" aria-hidden="true" />
            </div>
          </motion.div>
          {!isHeroMobile && <ClaraParticles3D />}
        </div>

        {/* Content layer — text sits directly on hero, NO card/surface */}
        <motion.div
          className="hero-content-layer"
          style={shouldAnimate && !isHeroMobile ? { y: textParallaxY } : undefined}
        >
          <div className="hero-copy-column">
            <motion.div
              variants={containerVariants}
              initial={shouldAnimate ? 'hidden' : 'visible'}
              animate="visible"
              className="hero-copy-open"
            >
              <motion.div variants={itemVariants} className="hero-editorial-stack">
                <h1 className="hero-brand-display">CLARA</h1>
                <p className="hero-support-headline">
                  <Balancer>
                    Assistência confiável para documentos, assinatura e tramitação no SEI-Rio.
                  </Balancer>
                </p>
                <p className="hero-description text-body">
                  <Balancer>
                    A CLARA orienta, esclarece e apoia você em cada etapa do processo no SEI-Rio, com respostas precisas, referências e segurança.
                  </Balancer>
                </p>
              </motion.div>

              <motion.div variants={itemVariants} className="hero-actions flex flex-col sm:flex-row gap-4 pt-2">
                <button
                  className="btn-cinematic-glow hero-cta-button hero-cta-primary type-label flex items-center justify-center gap-2 sm:whitespace-nowrap"
                  onClick={() => openChat()}
                  onMouseMove={handleMagneticMove}
                  onMouseLeave={handleMagneticLeave}
                >
                  <ChatCircle weight="light" size={18} aria-hidden="true" />
                  Iniciar chat com a CLARA
                  <ArrowRight weight="light" size={18} aria-hidden="true" />
                </button>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>

        {/* Bottom info bar — integrated into the hero */}
        <motion.div
          className="hero-info-bar"
          initial={shouldAnimate ? { opacity: 0, y: 12 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={shouldAnimate ? { duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] } : { duration: 0 }}
        >
          <div className="hero-info-bar-inner">
            <div className="hero-info-column">
              <div className="hero-info-icon-wrap">
                <ShieldCheck weight="light" size={18} aria-hidden="true" />
              </div>
              <div>
                <p className="hero-info-title">Transparência</p>
                <nav className="hero-info-links" aria-label="Transparência">
                  <Link to="/privacidade">Política de Privacidade</Link>
                  <Link to="/termos">Termos de Uso</Link>
                  <Link to="/admin">Acesso administrativo</Link>
                </nav>
              </div>
            </div>

            <div className="hero-info-column">
              <div className="hero-info-icon-wrap">
                <ChatCircle weight="light" size={18} aria-hidden="true" />
              </div>
              <div>
                <p className="hero-info-title">Produto</p>
                <nav className="hero-info-links" aria-label="Produto">
                  <Link to="/#funcionalidades">Como funciona</Link>
                  <Link to="/#faq">FAQ</Link>
                  <button type="button" onClick={() => openChat()} className="hero-info-link-btn">
                    Iniciar chat
                  </button>
                </nav>
              </div>
            </div>

            <div className="hero-info-column">
              <div className="hero-info-icon-wrap">
                <EnvelopeSimple weight="light" size={18} aria-hidden="true" />
              </div>
              <div>
                <p className="hero-info-title">Contato</p>
                <nav className="hero-info-links" aria-label="Contato">
                  <a href={SITE_CONTACT_MAILTO}>E-mail direto</a>
                  <a href="https://www.linkedin.com/in/wilsonmalafaia/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
                  <span className="hero-info-note">Projeto autoral em maturação</span>
                </nav>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
