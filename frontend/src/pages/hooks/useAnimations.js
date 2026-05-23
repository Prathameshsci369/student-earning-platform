/**
 * Custom React Hooks for Animations
 * Reusable hooks that encapsulate animation logic
 * Use in any component without modifying component code
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { useInView } from 'react-intersection-observer';
import gsap from 'gsap';

// ========== useScrollAnimation ==========
/**
 * Trigger animation when element comes into view
 * Usage: const { ref, inView } = useScrollAnimation();
 */
export const useScrollAnimation = (options = {}) => {
  const { ref, inView } = useInView({
    threshold: options.threshold || 0.2,
    triggerOnce: options.triggerOnce !== undefined ? options.triggerOnce : true,
    ...options,
  });

  return { ref, inView };
};

// ========== useParallax ==========
/**
 * Add parallax effect to element
 * Usage: const parallaxRef = useParallax(0.5);
 */
export const useParallax = (speed = 0.5) => {
  const ref = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!ref.current) return;
      const scrollY = window.scrollY;
      ref.current.style.transform = `translateY(${scrollY * speed}px)`;
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [speed]);

  return ref;
};

// ========== useFloatingAnimation ==========
/**
 * Continuous floating animation
 * Usage: const floatRef = useFloatingAnimation(20);
 */
export const useFloatingAnimation = (distance = 20) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;

    const tween = gsap.to(ref.current, {
      duration: 3,
      y: -distance,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
    });

    return () => tween.kill();
  }, [distance]);

  return ref;
};

// ========== usePulseAnimation ==========
/**
 * Pulse scale animation
 * Usage: const pulseRef = usePulseAnimation();
 */
export const usePulseAnimation = (scale = 1.1) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;

    // Fixed: GSAP to() doesn't accept arrays for opacity; use yoyo + repeat instead
    const tween = gsap.to(ref.current, {
      duration: 1.5,
      scale: scale,
      opacity: 0.7,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
    });

    return () => tween.kill();
  }, [scale]);

  return ref;
};

// ========== useGlowAnimation ==========
/**
 * Glow pulse effect
 * Usage: const glowRef = useGlowAnimation();
 */
export const useGlowAnimation = () => {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;

    const tween = gsap.fromTo(
      ref.current,
      { boxShadow: '0 0 0px rgba(124, 58, 237, 0.5)' },
      {
        boxShadow: '0 0 20px rgba(124, 58, 237, 0.8)',
        duration: 2,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      }
    );

    return () => tween.kill();
  }, []);

  return ref;
};

// ========== useCountUp ==========
/**
 * Animate number counter
 * Usage: const { ref, value } = useCountUp(1000, 2);
 */
export const useCountUp = (target = 100, duration = 1) => {
  const ref = useRef(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const obj = { value: 0 };
    const tween = gsap.to(obj, {
      value: target,
      duration: duration,
      ease: 'power2.out',
      onUpdate: function () {
        setValue(Math.floor(obj.value));
      },
    });

    return () => tween.kill();
  }, [target, duration]);

  return { ref, value };
};

// ========== useTypingAnimation ==========
/**
 * Typewriter text effect
 * Usage: const { ref, displayText } = useTypingAnimation("Hello World", 0.05);
 */
export const useTypingAnimation = (text = '', speed = 0.05) => {
  const ref = useRef(null);
  const [displayText, setDisplayText] = useState('');

  useEffect(() => {
    let index = 0;
    setDisplayText('');

    const interval = setInterval(() => {
      if (index < text.length) {
        setDisplayText(text.slice(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
      }
    }, speed * 1000);

    return () => clearInterval(interval);
  }, [text, speed]);

  return { ref, displayText };
};

// ========== useShakeAnimation ==========
/**
 * Shake animation on trigger
 * Usage: const { ref, shake } = useShakeAnimation();
 */
export const useShakeAnimation = (intensity = 5) => {
  const ref = useRef(null);

  const shake = useCallback(() => {
    if (!ref.current) return;

    gsap.timeline()
      .to(ref.current, { x: intensity, duration: 0.05 }, 0)
      .to(ref.current, { x: -intensity, duration: 0.05 })
      .to(ref.current, { x: 0, duration: 0.05 });
  }, [intensity]);

  return { ref, shake };
};

// ========== useBounceAnimation ==========
/**
 * Bounce animation on trigger
 * Usage: const { ref, bounce } = useBounceAnimation();
 */
export const useBounceAnimation = (bounces = 3) => {
  const ref = useRef(null);

  const bounce = useCallback(() => {
    if (!ref.current) return;

    const timeline = gsap.timeline();

    for (let i = 0; i < bounces; i++) {
      timeline
        .to(ref.current, { y: -30, duration: 0.3, ease: 'sine.out' }, i * 0.6)
        .to(ref.current, { y: 0, duration: 0.3, ease: 'sine.in' }, i * 0.6 + 0.3);
    }
  }, [bounces]);

  return { ref, bounce };
};

// ========== useFlipAnimation ==========
/**
 * Flip card animation
 * Usage: const { ref, flip } = useFlipAnimation();
 */
export const useFlipAnimation = () => {
  const ref = useRef(null);
  const [isFlipped, setIsFlipped] = useState(false);

  const flip = useCallback(() => {
    if (!ref.current) return;

    gsap.to(ref.current, {
      duration: 0.6,
      rotationY: isFlipped ? 0 : 180,
      transformOrigin: '50% 50%',
      ease: 'back.out(1.7)',
    });

    setIsFlipped(prev => !prev);
  }, [isFlipped]);

  return { ref, flip, isFlipped };
};

// ========== useScrollToReveal ==========
/**
 * Reveal animation on scroll into view
 * Fixed: use a local ref for the element and useInView's ref as a callback ref
 * Usage: const { ref } = useScrollToReveal();
 */
export const useScrollToReveal = () => {
  const elementRef = useRef(null);
  const { ref: inViewRef, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true,
  });

  // Merge both refs onto the same element
  const setRefs = useCallback(
    (node) => {
      elementRef.current = node;
      inViewRef(node);
    },
    [inViewRef]
  );

  useEffect(() => {
    if (inView && elementRef.current) {
      gsap.to(elementRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: 'power2.out',
      });
    }
  }, [inView]);

  return setRefs;
};

// ========== useMouseFollower ==========
/**
 * Element follows mouse cursor
 * Fixed: track position in refs, not state, to avoid stale closures in rAF
 * Usage: const followerRef = useMouseFollower(0.1);
 */
export const useMouseFollower = (smoothing = 0.1) => {
  const ref = useRef(null);
  // Use refs for mutable values to avoid stale closures in rAF
  const currentX = useRef(0);
  const currentY = useRef(0);
  const targetX = useRef(0);
  const targetY = useRef(0);
  const rafId = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      targetX.current = e.clientX;
      targetY.current = e.clientY;
    };

    const animate = () => {
      if (!ref.current) {
        rafId.current = requestAnimationFrame(animate);
        return;
      }

      currentX.current += (targetX.current - currentX.current) * smoothing;
      currentY.current += (targetY.current - currentY.current) * smoothing;

      ref.current.style.transform = `translate(${currentX.current}px, ${currentY.current}px)`;
      rafId.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove);
    rafId.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [smoothing]);

  return ref;
};

// ========== useHoverAnimation ==========
/**
 * Animation on hover
 * Usage: const { ref, isHovering } = useHoverAnimation(onHover, onUnhover);
 */
export const useHoverAnimation = (onHover, onUnhover) => {
  const ref = useRef(null);
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const handleHoverEnter = () => {
      setIsHovering(true);
      if (onHover) onHover();
    };

    const handleHoverLeave = () => {
      setIsHovering(false);
      if (onUnhover) onUnhover();
    };

    element.addEventListener('mouseenter', handleHoverEnter);
    element.addEventListener('mouseleave', handleHoverLeave);

    return () => {
      element.removeEventListener('mouseenter', handleHoverEnter);
      element.removeEventListener('mouseleave', handleHoverLeave);
    };
  }, [onHover, onUnhover]);

  return { ref, isHovering };
};

// ========== useStaggerAnimation ==========
/**
 * Stagger animation for multiple children
 * Fixed: useInView ref is now properly attached to the wrapper element
 * Usage: const ref = useStaggerAnimation();  — attach to wrapper element
 */
export const useStaggerAnimation = (stagger = 0.1) => {
  const elementRef = useRef(null);
  const { ref: inViewRef, inView } = useInView({ threshold: 0.2, triggerOnce: true });

  // Merge both refs
  const setRefs = useCallback(
    (node) => {
      elementRef.current = node;
      inViewRef(node);
    },
    [inViewRef]
  );

  useEffect(() => {
    if (!inView || !elementRef.current) return;

    const children = elementRef.current.children;

    gsap.fromTo(
      children,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: stagger,
        ease: 'power2.out',
      }
    );
  }, [inView, stagger]);

  return setRefs;
};

// ========== useScrollVelocity ==========
/**
 * Get scroll velocity for dynamic animations
 * Usage: const velocity = useScrollVelocity();
 */
export const useScrollVelocity = () => {
  const [velocity, setVelocity] = useState(0);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const newVelocity = currentScrollY - lastScrollY.current;
      setVelocity(newVelocity);
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return velocity;
};

// ========== useAutoAnimateOnLoad ==========
/**
 * Automatically animate element on component mount
 * Usage: const ref = useAutoAnimateOnLoad({ scale: [0, 1] });
 */
export const useAutoAnimateOnLoad = (animationConfig = {}) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;

    const tween = gsap.from(ref.current, {
      opacity: 0,
      scale: 0.8,
      duration: 0.5,
      ease: 'back.out(1.7)',
      ...animationConfig,
    });

    return () => tween.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return ref;
};
