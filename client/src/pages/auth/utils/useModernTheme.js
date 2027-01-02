import { useEffect, useState } from "react";

export default function useModernTheme(userId) {
  const storageKey = `userTheme-${userId}`;
  const [isDark, setIsDark] = useState(
    () => sessionStorage.getItem(storageKey) === "dark",
  );

  useEffect(() => {
    let active = true;

    const loadTheme = async () => {
      const savedTheme = await window.cookieStore?.get(storageKey);
      if (!active || !savedTheme) return;

      const dark = savedTheme.value === "dark";
      setIsDark(dark);
      sessionStorage.setItem(storageKey, dark ? "dark" : "light");
    };

    loadTheme();
    return () => {
      active = false;
    };
  }, [storageKey]);

  return isDark;
}
