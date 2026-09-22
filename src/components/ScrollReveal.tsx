import React, { Children, cloneElement, isValidElement, ReactNode } from 'react';
import { ScrollRevealAnimation, useScrollReveal } from '@/hooks/useScrollReveal';

export interface ScrollRevealProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  animation?: ScrollRevealAnimation;
  delay?: number;
  duration?: number;
  threshold?: number;
  once?: boolean;
  as?: React.ElementType;
}

export function ScrollReveal({
  children,
  animation = 'fade-up',
  delay = 0,
  duration = 750,
  threshold = 0.12,
  once = true,
  className = '',
  style,
  as: Component = 'div',
  ...rest
}: ScrollRevealProps) {
  const { ref, getClassName, getStyle } = useScrollReveal<HTMLDivElement>({
    animation,
    delay,
    duration,
    threshold,
    once,
  });

  return (
    <Component
      ref={ref}
      className={getClassName(className)}
      style={getStyle(style)}
      {...rest}
    >
      {children}
    </Component>
  );
}

export interface ScrollRevealContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  animation?: ScrollRevealAnimation;
  stagger?: number; // Delay increment per child in ms (e.g. 100)
  baseDelay?: number;
  duration?: number;
  threshold?: number;
  as?: React.ElementType;
}

export function ScrollRevealContainer({
  children,
  animation = 'fade-up',
  stagger = 100,
  baseDelay = 0,
  duration = 750,
  threshold = 0.1,
  className = '',
  as: Component = 'div',
  ...rest
}: ScrollRevealContainerProps) {
  const { ref, isRevealed, getClassName } = useScrollReveal<HTMLDivElement>({
    animation: 'fade-up',
    threshold,
    once: true,
  });

  const animatedChildren = Children.map(children, (child, index) => {
    if (!isValidElement(child)) return child;

    const childDelay = baseDelay + index * stagger;
    const animClass = `sr-${animation}`;
    const revealedClass = isRevealed ? 'sr-revealed' : '';
    const childClasses = `sr-item ${animClass} ${revealedClass} ${child.props.className || ''}`.trim();

    return cloneElement(child, {
      className: childClasses,
      style: {
        ...child.props.style,
        transitionDelay: `${childDelay}ms`,
        transitionDuration: `${duration}ms`,
      },
    } as React.HTMLAttributes<HTMLElement>);
  });

  return (
    <Component ref={ref} className={className} {...rest}>
      {animatedChildren}
    </Component>
  );
}

export interface ScrollRevealItemProps extends React.HTMLAttributes<HTMLElement> {
  children: ReactNode;
  animation?: ScrollRevealAnimation;
  delay?: number;
  duration?: number;
  threshold?: number;
  once?: boolean;
  as?: React.ElementType;
}

export function ScrollRevealItem({
  children,
  animation = 'fade-up',
  delay = 0,
  duration = 750,
  threshold = 0.12,
  once = true,
  className = '',
  style,
  as: Component = 'div',
  ...rest
}: ScrollRevealItemProps) {
  const { ref, getClassName, getStyle } = useScrollReveal<HTMLElement>({
    animation,
    delay,
    duration,
    threshold,
    once,
  });

  return (
    <Component
      ref={ref}
      className={getClassName(className)}
      style={getStyle(style)}
      {...rest}
    >
      {children}
    </Component>
  );
}

ScrollReveal.Container = ScrollRevealContainer;
ScrollReveal.Item = ScrollRevealItem;

export default ScrollReveal;

