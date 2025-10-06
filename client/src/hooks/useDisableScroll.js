// hooks/useDisableScroll.js
import { useEffect } from "react";

const useDisableScroll = (ref) => {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const preventDefault = (e) => e.preventDefault();

    const lockScroll = () => {
      el.style.overflow = "hidden";
      el.style.touchAction = "none";
    };

    const unlockScroll = () => {
      el.style.overflow = "";
      el.style.touchAction = "";
    };

    // Listen to selection dragging via scroll
    const preventScrollViaSelection = () => {
      el.scrollTop = 0;
    };

    el.addEventListener("wheel", preventDefault, { passive: false });
    el.addEventListener("touchmove", preventDefault, { passive: false });
    el.addEventListener("scroll", preventScrollViaSelection);

    lockScroll();

    return () => {
      el.removeEventListener("wheel", preventDefault);
      el.removeEventListener("touchmove", preventDefault);
      el.removeEventListener("scroll", preventScrollViaSelection);
      unlockScroll();
    };
  }, [ref]);
};

export default useDisableScroll;
