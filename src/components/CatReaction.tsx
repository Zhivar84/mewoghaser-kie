"use client";
import { readStored } from "./readStored";
import { celebrateVote } from "./Companion";
import { useEffect, useState } from "react";
import styles from "./Cats.module.css";

const moods = {
  agree: ["#ffb75e", "#d36b38"],
  disagree: ["#b2a1e2", "#7761ae"],
  GIRL: ["#ffb599", "#e36e66"],
  BOY: ["#96cbeb", "#488db8"],
  BOTH: ["#ffbc64", "#be6b36"],
  NOT_ENOUGH_INFO: ["#b6a4ed", "#8362bd"],
  NO_OPINION: ["#99d6bf", "#478e7d"],
};
type Mood = keyof typeof moods;
function Kitty({ mood }: { mood: Mood }) {
  const [fur, stripe] = moods[mood];
  const sleepy = mood === "NO_OPINION";
  const annoyed = mood === "disagree";
  const gesturing = annoyed || mood === "agree";
  return (
    <g className={styles.kitty}>
      <g transform={gesturing ? "translate(25 0) scale(-1 1)" : undefined}>
        <g className={styles.tail}>
          <path d="M17 25h5v-2h1v-5h1v-2h3v1h1v4h-1v4h-2v2h-3v1h-5z" />
          <path
            fill={fur}
            d="M18 26h5v-2h1v-5h1v-2h1v1h1v2h-1v4h-2v2h-2v1h-4z"
          />
          <path fill={stripe} d="M24 20h2v2h-2z" />
        </g>
      </g>
      <path d="M6 17h12v3h2v4h1v4H3v-4h1v-4h2z" />
      <path fill={fur} d="M7 18h10v3h2v4h1v2H4v-2h1v-4h2z" />
      <path fill="#fff3d9" d="M9 21h6v2h1v4H8v-4h1z" />
      <path d="M7 24h1v3H7zm9 0h1v3h-1zM11 26h2v2h-2z" />
      <g className={styles.head}>
        <path d="M3 4h3v1h2v2h8V5h2V4h3v7h1v6h-2v2h-3v1H7v-1H4v-2H2v-6h1z" />
        <path
          fill={fur}
          d="M4 5h2v1h1v2h10V6h1V5h2v7h1v4h-2v2h-3v1H8v-1H5v-2H3v-4h1z"
        />
        <path
          fill={stripe}
          d="M9 8h1v2H9zm2 0h2v3h-2zm3 0h1v2h-1zM3 12h2v1H3zm16 0h2v1h-2z"
        />
        <path
          fill="#fa7887"
          d="M5 7h1v1h1v1H5zm14 0h-1v1h-1v1h2zM5 15h3v1H5zm11 0h3v1h-3z"
        />
        <path fill="#fff5df" d="M8 16h2v-2h4v2h2v2H8z" />
        <path
          className={styles.eyes}
          d={
            mood === "agree"
              ? "M6 13h1v-1h2v1h1v1H9v-1H7v1H6zm8 0h1v-1h2v1h1v1h-1v-1h-2v1h-1z"
              : sleepy
                ? "M6 13h4v1H6zm8 0h4v1h-4z"
                : annoyed
                  ? "M6 11h2v1h2v2H8v-1H6zm12 0h-2v1h-2v2h2v-1h2z"
                  : "M7 12h2v3H7zm8 0h2v3h-2z"
          }
        />
        <path
          d={
            annoyed
              ? "M10 15h4v1h-4zm-1 1h1v1H9zm5 0h1v1h-1z"
              : mood === "NOT_ENOUGH_INFO"
                ? "M11 15h2v2h-2z"
                : "M11 14h2v2h-2zm-2 2h2v1H9zm4 0h2v1h-2z"
          }
        />
        {mood === "agree" && <path fill="#d53e62" d="M10 17h4v1h-4z" />}
        {mood === "GIRL" && (
          <path fill="#b72254" d="M14 4h2v1h2V4h2v4h-2V7h-2v1h-2z" />
        )}
        {mood === "BOY" && (
          <path fill="#295ba4" d="M4 8V5h2V3h8v2h2v2h3v2H4z" />
        )}
      </g>
      {gesturing && (
        <g className={styles.foreleg}>
          <g transform={annoyed ? "translate(0 41) scale(1 -1)" : undefined}>
            <path d="M16 20h4v-1h2v-2h1v-5h1v-1h3v1h1v5h3v1h1v5h-1v2h-8v-1h-7z" />
            <path
              fill={fur}
              d="M15 20h6v-1h2v-1h1v-5h1v-1h1v1h1v5h3v1h1v3h-1v2h-6v-1h-9z"
            />
            <path
              fill={stripe}
              d="M18 20h1v2h-1zm2 0h1v1h-1zm8 0h3v1h-3zm0 2h2v1h-2z"
            />
            <path fill="#fff3d9" d="M25 13h1v3h-1zm-2 6h2v1h-2z" />
          </g>
        </g>
      )}
    </g>
  );
}

export function VoteCat({ mood }: { mood: Mood }) {
  const paired = mood === "BOTH";
  return (
    <svg
      className={styles.sprite}
      data-mood={mood}
      aria-hidden="true"
      viewBox={
        paired
          ? "0 0 46 32"
          : mood === "agree" || mood === "disagree"
            ? "-3 0 40 32"
            : "0 0 36 32"
      }
      fill="#412333"
      shapeRendering="crispEdges"
    >
      <g transform={paired ? "translate(0 2) scale(.92)" : "translate(2 1)"}>
        <Kitty mood={mood} />
      </g>
      {paired && (
        <g transform="translate(46 5) scale(-.84 .84)">
          <Kitty mood="NO_OPINION" />
        </g>
      )}
      {mood === "NOT_ENOUGH_INFO" && (
        <path
          className={styles.sign}
          fill="#9562df"
          d="M25 3h7v2h2v5h-2v2h-3v2h-3v-4h2V9h3V6h-5v2h-3V5h2zm1 13h3v3h-3z"
        />
      )}
      {mood === "NO_OPINION" && (
        <path
          className={styles.sign}
          fill="#389c85"
          d="M24 10h6v2h-2v2h-2v1h4v2h-6v-3h2v-2h-2zm4-8h7v2h-2v2h-2v1h4v2h-7V6h2V4h-2z"
        />
      )}
    </svg>
  );
}

export function CatReaction({ id }: { id: string }) {
  const key = "mewoghaser-kie:reaction:" + id;
  const [choice, choose] = useState<string | null>(null);
  useEffect(() => {
    try {
      choose(readStored(localStorage, key));
    } catch {
      /* In-memory reactions still work. */
    }
  }, [key]);
  return (
    <div
      className={styles.reactions}
      role="group"
      aria-label="نظرت دربارهٔ حرف راوی"
    >
      <span>با حرف راوی...</span>
      {(["agree", "disagree"] as const).map((mood) => (
        <button
          key={mood}
          type="button"
          aria-pressed={choice === mood}
          onClick={() => {
            const next = choice === mood ? null : mood;
            choose(next);
            if (next) celebrateVote();
            try {
              if (next) localStorage.setItem(key, next);
              else localStorage.removeItem(key);
            } catch {
              /* Keep the current selection on screen. */
            }
          }}
        >
          <VoteCat mood={mood} />
          {mood === "agree" ? "موافقم" : "مخالفم"}
        </button>
      ))}
    </div>
  );
}
