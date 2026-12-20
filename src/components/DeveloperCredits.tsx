'use client';

import React, { useState } from 'react';
import { X, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { developmentTeam } from '@/config/team';

interface DeveloperCreditsProps {
  customClass?: string;
  showDivider?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
}

export function DeveloperCredits({ customClass = "", showDivider = true, isOpen, onClose }: DeveloperCreditsProps) {
  const [showDeveloperModal, setShowDeveloperModal] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  React.useEffect(() => {
    if (isOpen !== undefined) {
      setShowDeveloperModal(isOpen);
    }
  }, [isOpen]);

  const handleClose = () => {
    setShowDeveloperModal(false);
    if (onClose) onClose();
  };

  const preloadAvatars = React.useCallback(() => {
    developmentTeam.forEach((member) => {
      if (member.avatar) {
        const img = new Image();
        img.src = member.avatar;
      }
    });
  }, []);

  React.useEffect(() => {
    preloadAvatars();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showDeveloperModal) {
        setShowDeveloperModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showDeveloperModal, preloadAvatars]);

  return (
    <>
      <div className={`text-center text-xs text-slate-500 dark:text-slate-500 flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-3 px-6 max-w-md sm:max-w-none mx-auto leading-relaxed ${customClass}`}>
        <span className="flex flex-col sm:flex-row items-center sm:gap-1 text-center">
          <span>© {new Date().getFullYear()} Exam Division, Rajarata University of Sri Lanka.</span>
          <span>All Rights Reserved.</span>
        </span>
        {showDivider && <span className="hidden sm:inline text-slate-300 dark:text-slate-800">|</span>}
        <button
          type="button"
          onClick={() => setShowDeveloperModal(true)}
          onMouseEnter={preloadAvatars}
          onFocus={preloadAvatars}
          className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 font-bold hover:underline cursor-pointer transition-colors"
        >
          Developer Details
        </button>
      </div>

      <AnimatePresence>
        {showDeveloperModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 overflow-hidden"
            onClick={handleClose}
            role="dialog"
            aria-modal="true"
            aria-label="Development Team Details"
          >
            {/* Smooth Hardware-Accelerated Container */}
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.94,
                y: 12,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.95,
                y: 8,
              }}
              transition={{
                type: 'spring',
                damping: 30,
                stiffness: 350,
                mass: 0.7,
              }}
              style={{ willChange: 'transform, opacity' }}
              className="relative bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-2xl shadow-black/30 w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden text-left origin-center"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/70 backdrop-blur-md">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                    Developer Details
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                    Meet the creative minds behind the Rajarata University Graduation Portal
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                  type="button"
                  onClick={handleClose}
                  className="rounded-full p-2 text-slate-400 dark:text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800/80 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                  aria-label="Close Modal"
                >
                  <X className="h-5 w-5" />
                </motion.button>
              </div>

              {/* Modal Body / Team Cards */}
              <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30 dark:bg-slate-950/20">
                <motion.div
                  variants={{
                    hidden: { opacity: 0 },
                    show: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.04,
                        delayChildren: 0.04,
                      },
                    },
                  }}
                  initial="hidden"
                  animate="show"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                  {developmentTeam.map((member) => {
                    const initials = member.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

                    return (
                      <motion.div
                        key={member.name}
                        variants={{
                          hidden: { opacity: 0, y: 14, scale: 0.97 },
                          show: {
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
                          },
                        }}
                        whileHover={{
                          y: -4,
                          scale: 1.015,
                          transition: { type: 'spring', stiffness: 400, damping: 25 },
                        }}
                        style={{ willChange: 'transform, opacity' }}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 p-5 hover:border-blue-500/40 dark:hover:border-blue-500/40 hover:shadow-xl dark:hover:shadow-black/50"
                      >
                        <div>
                          {/* Avatar */}
                          <div className="flex items-start gap-3.5 mb-4">
                            {member.avatar && !imgErrors[member.name] ? (
                              <img
                                src={member.avatar}
                                alt={member.name}
                                loading="eager"
                                decoding="async"
                                fetchPriority="high"
                                onError={() => setImgErrors(prev => ({ ...prev, [member.name]: true }))}
                                className="h-12 w-12 rounded-xl object-cover border border-slate-200 dark:border-slate-800 shadow-xs shrink-0"
                              />
                            ) : (
                              <div className="h-12 w-12 rounded-xl bg-blue-600 dark:bg-blue-500 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs">
                                {initials}
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 leading-snug whitespace-normal break-words">
                                {member.name}
                              </h3>
                              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5 leading-snug whitespace-normal break-words">
                                {member.role}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Contact Options */}
                        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Connect
                          </span>
                          <div className="flex items-center gap-1">
                            {member.github && (
                              <motion.a
                                whileHover={{ scale: 1.15, y: -1 }}
                                whileTap={{ scale: 0.9 }}
                                transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                                href={member.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="GitHub"
                                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              >
                                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.138 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                                </svg>
                              </motion.a>
                            )}
                            {member.linkedin && (
                              <motion.a
                                whileHover={{ scale: 1.15, y: -1 }}
                                whileTap={{ scale: 0.9 }}
                                transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                                href={member.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="LinkedIn"
                                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              >
                                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                                  <path fillRule="evenodd" clipRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764 0-.973.784-1.763 1.75-1.763s1.75.79 1.75 1.763c0 .974-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                                </svg>
                              </motion.a>
                            )}
                            {member.email && (
                              <motion.a
                                whileHover={{ scale: 1.15, y: -1 }}
                                whileTap={{ scale: 0.9 }}
                                transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                                href={`mailto:${member.email}`}
                                title="Email"
                                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              >
                                <Mail className="h-4 w-4" />
                              </motion.a>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-3.5 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/70 backdrop-blur-md flex justify-end">
                <Button
                  type="button"
                  onClick={handleClose}
                  className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 font-semibold text-xs h-8 px-4 rounded-xl cursor-pointer transition-all active:scale-95"
                >
                  Close
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
