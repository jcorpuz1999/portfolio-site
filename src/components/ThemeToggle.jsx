import { flushSync } from 'react-dom';
import UseAnimations from 'react-useanimations';
import sun from 'react-useanimations/lib/sun';
import moon from 'react-useanimations/lib/moon';
import { useTheme } from '../context/useTheme';
import './ThemeToggle.css';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  const onClick = event => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) {
      toggleTheme();
      return;
    }
    // Reveal the new theme as a circle growing out of the switch.
    const box = event.currentTarget.getBoundingClientRect();
    const root = document.documentElement;
    root.style.setProperty('--reveal-x', `${box.left + box.width / 2}px`);
    root.style.setProperty('--reveal-y', `${box.top + box.height / 2}px`);
    const next = theme === 'light' ? 'dark' : 'light';
    document.startViewTransition(() => {
      flushSync(toggleTheme);
      root.setAttribute('data-theme', next);
    });
  };

  return (
    <UseAnimations
      animation={theme === 'light' ? moon : sun}
      size={24}
      onClick={onClick}
      render={(events, anim) => (
        <button
          type="button"
          className="theme-toggle"
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          {...events}
        >
          <span {...anim} />
        </button>
      )}
    />
  );
}
