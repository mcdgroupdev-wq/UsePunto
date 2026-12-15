import { motion, useScroll, useTransform } from 'motion/react';

const BACKGROUND_SCREENS = [
  {
    src: '/assets/aistudio/Screenshot_2026-12-14-18-38-11-285_app.rork.g5qa71ndoqsgbq34lfd0p_7501dd1c.jpg',
    positionClass: 'top-[4%] -left-[12%] sm:left-[2%] w-[155px] sm:w-[220px] -rotate-[12deg]',
    speed: -90,
  },
  {
    src: '/assets/aistudio/Screenshot_2026-12-14-21-28-42-878_app.rork.g5qa71ndoqsgbq34lfd0p_fa5b43b6.jpg',
    positionClass: 'top-[14%] -right-[12%] sm:right-[3%] w-[160px] sm:w-[225px] rotate-[10deg]',
    speed: 110,
  },
  {
    src: '/assets/aistudio/Screenshot_2026-12-14-21-28-37-523_app.rork.g5qa71ndoqsgbq34lfd0p_74782558.jpg',
    positionClass: 'top-[38%] -left-[10%] sm:left-[4%] w-[150px] sm:w-[210px] rotate-[8deg]',
    speed: -120,
  },
  {
    src: '/assets/aistudio/Screenshot_2026-12-14-21-28-08-091_app.rork.g5qa71ndoqsgbq34lfd0p_7786d58c.jpg',
    positionClass: 'top-[58%] -right-[10%] sm:right-[4%] w-[155px] sm:w-[215px] -rotate-[9deg]',
    speed: 130,
  },
  {
    src: '/assets/aistudio/Screenshot_2026-12-14-21-27-58-912_app.rork.g5qa71ndoqsgbq34lfd0p_fc5c83c5.jpg',
    positionClass: 'top-[78%] left-[4%] sm:left-[10%] w-[145px] sm:w-[195px] -rotate-[6deg]',
    speed: -85,
  },
] as const;

const GALAXY_STARS = [
  { x: '8%', y: '7%', size: 2, opacity: 0.7, delay: 0, duration: 3.4 },
  { x: '22%', y: '12%', size: 1.5, opacity: 0.5, delay: 0.8, duration: 4.2 },
  { x: '37%', y: '5%', size: 2.5, opacity: 0.85, delay: 0.4, duration: 3.8 },
  { x: '54%', y: '9%', size: 1.5, opacity: 0.55, delay: 1.2, duration: 4.5 },
  { x: '71%', y: '6%', size: 2, opacity: 0.75, delay: 0.2, duration: 3.6 },
  { x: '88%', y: '11%', size: 2.5, opacity: 0.8, delay: 1.4, duration: 4.1 },
  { x: '15%', y: '23%', size: 1.5, opacity: 0.45, delay: 0.6, duration: 5 },
  { x: '46%', y: '20%', size: 2, opacity: 0.65, delay: 1.7, duration: 3.9 },
  { x: '66%', y: '26%', size: 1.5, opacity: 0.55, delay: 0.3, duration: 4.6 },
  { x: '91%', y: '29%', size: 2, opacity: 0.7, delay: 1.1, duration: 3.5 },
  { x: '6%', y: '39%', size: 2.5, opacity: 0.75, delay: 0.9, duration: 4.4 },
  { x: '29%', y: '44%', size: 1.5, opacity: 0.5, delay: 1.8, duration: 3.7 },
  { x: '58%', y: '37%', size: 2, opacity: 0.65, delay: 0.5, duration: 4.8 },
  { x: '78%', y: '45%', size: 2, opacity: 0.75, delay: 1.3, duration: 3.6 },
  { x: '14%', y: '57%', size: 1.5, opacity: 0.55, delay: 0.1, duration: 4.2 },
  { x: '41%', y: '61%', size: 2.5, opacity: 0.8, delay: 1.5, duration: 3.9 },
  { x: '69%', y: '55%', size: 1.5, opacity: 0.45, delay: 0.7, duration: 5.1 },
  { x: '86%', y: '63%', size: 2, opacity: 0.7, delay: 1.9, duration: 4.0 },
  { x: '19%', y: '74%', size: 2, opacity: 0.65, delay: 0.4, duration: 3.8 },
  { x: '51%', y: '77%', size: 1.5, opacity: 0.5, delay: 1.1, duration: 4.7 },
  { x: '75%', y: '81%', size: 2.5, opacity: 0.8, delay: 0.6, duration: 3.5 },
  { x: '92%', y: '86%', size: 1.5, opacity: 0.55, delay: 1.6, duration: 4.3 },
  { x: '11%', y: '90%', size: 2, opacity: 0.7, delay: 0.9, duration: 3.9 },
  { x: '34%', y: '93%', size: 1.5, opacity: 0.45, delay: 0.2, duration: 4.6 },
  { x: '63%', y: '91%', size: 2, opacity: 0.65, delay: 1.3, duration: 4.1 },
] as const;

function FloatingBackdropPhone({
  src,
  positionClass,
  speed,
}: {
  src: string;
  positionClass: string;
  speed: number;
}) {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, speed]);

  return (
    <motion.div
      style={{ y }}
      className={`pointer-events-none absolute ${positionClass}`}
      aria-hidden="true"
    >
      <div className="overflow-hidden rounded-[26px] border border-white/15 bg-black/50 p-1 shadow-[0_24px_60px_rgba(0,0,0,0.85)] opacity-[0.28] blur-[0.4px]">
        <div className="aspect-[1080/2245] w-full overflow-hidden rounded-[21px]">
          <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-[106.8%] w-full -translate-y-[4.1%] object-cover object-top grayscale-[25%] contrast-[0.95] select-none"
          />
        </div>
      </div>
    </motion.div>
  );
}

export function GalaxyBackdrop() {
  const { scrollYProgress } = useScroll();
  const nebulaY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const starLayerY = useTransform(scrollYProgress, [0, 1], ['0%', '-10%']);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#030306]"
    >
      {/* Nebulosas cósmicas sutiles monocromáticas / galaxia profunda */}
      <motion.div style={{ y: nebulaY }} className="absolute inset-0">
        <div className="absolute -top-[18%] left-[12%] h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(148,163,184,0.14)_0%,rgba(63,63,70,0.06)_42%,transparent_72%)] blur-3xl" />
        <div className="absolute top-[28%] -right-[10%] h-[680px] w-[680px] rounded-full bg-[radial-gradient(circle,rgba(226,232,240,0.1)_0%,rgba(82,82,91,0.05)_45%,transparent_72%)] blur-3xl" />
        <div className="absolute bottom-[-12%] left-[18%] h-[600px] w-[760px] rounded-full bg-[radial-gradient(circle,rgba(161,161,170,0.11)_0%,rgba(39,39,42,0.05)_48%,transparent_74%)] blur-3xl" />
        {/* Órbitas cósmicas finas */}
        <div className="absolute top-[16%] left-1/2 h-[780px] w-[780px] -translate-x-1/2 rounded-full border border-white/[0.04]" />
        <div className="absolute top-[11%] left-1/2 h-[1060px] w-[1060px] -translate-x-1/2 rounded-full border border-white/[0.03]" />
      </motion.div>

      {/* Campo estelar con parallax y centelleo suave */}
      <motion.div style={{ y: starLayerY }} className="absolute inset-0">
        {GALAXY_STARS.map((star, index) => (
          <motion.span
            key={index}
            style={{
              left: star.x,
              top: star.y,
              width: star.size,
              height: star.size,
            }}
            animate={{
              opacity: [star.opacity * 0.35, star.opacity, star.opacity * 0.35],
              scale: [0.85, 1.15, 0.85],
            }}
            transition={{
              duration: star.duration,
              delay: star.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)]"
          />
        ))}
      </motion.div>

      {/* Capturas reales de App Store / Play Store de Punto flotando al ~28% de visibilidad en el fondo */}
      <div className="absolute inset-0 [mask-image:radial-gradient(ellipse_92%_85%_at_50%_50%,rgba(0,0,0,1)_35%,rgba(0,0,0,0.45)_85%,transparent_100%)]">
        {BACKGROUND_SCREENS.map((item) => (
          <FloatingBackdropPhone
            key={item.src}
            src={item.src}
            positionClass={item.positionClass}
            speed={item.speed}
          />
        ))}
      </div>

      {/* Velo oscuro sutil para garantizar máxima legibilidad del contenido frontal */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(3,3,6,0.68)_0%,rgba(3,3,6,0.42)_65%,rgba(3,3,6,0.82)_100%)]" />
    </div>
  );
}
