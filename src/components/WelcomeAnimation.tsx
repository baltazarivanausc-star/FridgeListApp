import { useEffect } from 'react';
import { motion } from 'motion/react';

interface WelcomeAnimationProps {
  userName: string;
  onComplete: () => void;
}

export function WelcomeAnimation({ userName, onComplete }: WelcomeAnimationProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="h-full bg-gradient-to-br from-cyan-100 via-blue-100 to-purple-100 flex flex-col items-center justify-center px-8 overflow-hidden">
      {/* Animated Fridge Character */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative mb-8"
      >
        {/* Fridge Body */}
        <div className="relative w-48 h-64 bg-gradient-to-b from-cyan-300 to-cyan-400 rounded-3xl shadow-2xl">
          {/* Fridge Door */}
          <motion.div
            initial={{ scaleX: 1 }}
            animate={{ scaleX: [1, 0.95, 1] }}
            transition={{ duration: 0.5, delay: 0.8, repeat: 2, repeatDelay: 0.3 }}
            className="absolute inset-0 bg-gradient-to-b from-cyan-400 to-cyan-500 rounded-3xl border-4 border-white/30 origin-left"
          >
            {/* Freezer Section */}
            <div className="h-20 border-b-4 border-white/30 flex items-center justify-center">
              <div className="w-2 h-8 bg-white/60 rounded-full"></div>
            </div>
            
            {/* Main Door Handle */}
            <div className="absolute top-32 right-4 w-2 h-16 bg-white/60 rounded-full"></div>
            
            {/* Cute Face */}
            <div className="absolute top-28 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
              {/* Eyes */}
              <div className="flex gap-6 mb-3">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.3, delay: 1, repeat: 3, repeatDelay: 0.5 }}
                  className="w-4 h-4 bg-gray-800 rounded-full"
                ></motion.div>
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.3, delay: 1, repeat: 3, repeatDelay: 0.5 }}
                  className="w-4 h-4 bg-gray-800 rounded-full"
                ></motion.div>
              </div>
              
              {/* Smile */}
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.3, delay: 1.2 }}
                className="w-12 h-6 border-b-4 border-gray-800 rounded-b-full"
              ></motion.div>
            </div>
          </motion.div>

          {/* Fridge Feet */}
          <div className="absolute -bottom-2 left-4 w-6 h-4 bg-gray-400 rounded-lg"></div>
          <div className="absolute -bottom-2 right-4 w-6 h-4 bg-gray-400 rounded-lg"></div>
        </div>

        {/* Waving Hand */}
        <motion.div
          initial={{ rotate: 0 }}
          animate={{ rotate: [0, 20, -20, 20, -20, 0] }}
          transition={{ duration: 0.6, delay: 1.5, repeat: 1 }}
          className="absolute -right-12 top-20 text-5xl origin-bottom-left"
        >
          👋
        </motion.div>
      </motion.div>

      {/* Greeting Text */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="text-center"
      >
        <h2 className="text-3xl text-gray-800 mb-2">
          Hello, {userName}!
        </h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 1.2 }}
          className="text-gray-600"
        >
          Great to see you again 👋
        </motion.p>
      </motion.div>

      {/* Loading Dots */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="flex gap-2 mt-8"
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
          className="w-3 h-3 bg-cyan-500 rounded-full"
        ></motion.div>
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
          className="w-3 h-3 bg-blue-500 rounded-full"
        ></motion.div>
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
          className="w-3 h-3 bg-purple-500 rounded-full"
        ></motion.div>
      </motion.div>
    </div>
  );
}
