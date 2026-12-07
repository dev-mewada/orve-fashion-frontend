import { motion } from 'framer-motion';
import { useReducedMotion } from '../hooks/useMotionPreferences';

export default function SplitText({
  text,
  as: Tag = 'h1',
  className = '',
  style = {},
  delay = 0,
  stagger = 0.028,
}) {
  const prefersReduced = useReducedMotion();
  const letters = Array.from(String(text || ''));

  if (prefersReduced) {
    return (
      <Tag className={className} style={style}>
        {text}
      </Tag>
    );
  }

  return (
    <Tag className={className} style={{ ...style, overflow: 'hidden' }} aria-label={text}>
      {letters.map((char, index) => (
        <motion.span
          key={`${char}-${index}`}
          aria-hidden="true"
          initial={{ y: '105%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          transition={{
            duration: 0.55,
            delay: delay + index * stagger,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            display: 'inline-block',
            whiteSpace: char === ' ' ? 'pre' : 'normal',
          }}
        >
          {char}
        </motion.span>
      ))}
    </Tag>
  );
}
