"use client";

import { ArrowLeft, Moon, Sun } from "@phosphor-icons/react";
import Link from "next/link";

export function AppHeader({
  mode = "teacher",
  onBack,
}: {
  mode?: "teacher" | "student";
  onBack?: () => void;
}) {
  function toggleTheme() {
    const explicitTheme = document.documentElement.dataset.theme;
    const currentlyDark = explicitTheme
      ? explicitTheme === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = !currentlyDark;
    document.documentElement.dataset.theme = next ? "dark" : "light";
  }

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="header-leading">
          {onBack ? (
            <button
              className="icon-button"
              onClick={onBack}
              aria-label="Return to activity maker"
            >
              <ArrowLeft aria-hidden="true" weight="bold" />
            </button>
          ) : null}
          <Link className="wordmark" href="/" aria-label="TinyClass home">
            tinyclass<span aria-hidden="true">.</span>
          </Link>
          <span className={`mode-label ${mode}`}>{mode} mode</span>
        </div>
        <button
          className="icon-button"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
        >
          <Sun className="theme-icon theme-icon-sun" aria-hidden="true" />
          <Moon className="theme-icon theme-icon-moon" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
