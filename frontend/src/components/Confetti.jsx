/**
 * Confetti Component
 * Animated confetti/particles for celebrations
 */

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const fruits = ['🍎', '🍊', '🍌', '🍇', '🍓', '🍑', '🥭', '🍉', '🍐', '🍒'];

const Confetti = () => {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const newParticles = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      fruit: fruits[Math.floor(Math.random() * fruits.length)],
      x: Math.random() * 100,
      delay: Math.random() * 0.5,
      duration: 2 + Math.random() * 2,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute text-4xl"
          initial={{
            x: `${particle.x}vw`,
            y: '-10vh',
            rotate: 0,
            opacity: 1,
          }}
          animate={{
            y: '110vh',
            rotate: 360,
            opacity: [1, 1, 0],
            x: `${particle.x + (Math.random() - 0.5) * 20}vw`,
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            ease: 'easeOut',
          }}
        >
          {particle.fruit}
        </motion.div>
      ))}
    </div>
  );
};

export default Confetti;

