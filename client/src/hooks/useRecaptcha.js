import { useEffect, useRef, useState } from "react";

export default function useRecaptcha(siteKey) {
  const [ready, setReady] = useState(false);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (!siteKey || loadedRef.current) return;

    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${siteKey}`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      loadedRef.current = true;
      setReady(true);
    };
    document.body.appendChild(script);
  }, [siteKey]);

  const executeRecaptcha = async (action = "default") => {
    if (!window.grecaptcha || !ready) {
      throw new Error("reCAPTCHA not ready");
    }

    return await window.grecaptcha.execute(siteKey, { action });
  };

  return { ready, executeRecaptcha };
}
