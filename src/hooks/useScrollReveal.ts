import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

export type ScrollRevealAnimation =
  | 'fade-up'
  | 'fade-down'
  | 'fade-left'
  | 'fade-right'
  | 'zoom-in'
  | 'blur-in'
  | 'clip-up'
  | 'scale-in';

export interface UseScrollRevealOptions {
  animation?: ScrollRevealAnimation;
  delay?: number; // ms
  duration?: number; // ms
  threshold?: number;
  once?: boolean;
}

export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  options: UseScrollRevealOptions = {}
) {
  const {
    animation = 'fade-up',
    delay = 0,
    duration = 750,
    threshold = 0.12,
    once = true,
  } = options;

  const elementRef = useRef<T | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) {
      setIsRevealed(true);
      return;
    }

    const node = elementRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsRevealed(true);
          if (once) {
            observer.unobserve(node);
          }
        } else if (!once) {
          setIsRevealed(false);
        }
      },
      {
        threshold,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [threshold, once, prefersReduced]);

  const getClassName = (customClasses = '') => {
    if (prefersReduced) return customClasses;

    const animClass = `sr-${animation}`;
    const revealedClass = isRevealed ? 'sr-revealed' : '';
    return `sr-item ${animClass} ${revealedClass} ${customClasses}`.trim();
  };

  const getStyle = (customStyle?: React.CSSProperties): React.CSSProperties => {
    if (prefersReduced) return customStyle || {};

    return {
      ...customStyle,
      transitionDelay: `${delay}ms`,
      transitionDuration: `${duration}ms`,
    };
  };

  return {
    ref: elementRef,
    isRevealed,
    className: getClassName(),
    style: getStyle(),
    getClassName,
    getStyle,
  };
}
