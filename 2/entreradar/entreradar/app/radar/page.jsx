"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useLocation } from "@/hooks/useLocation";
import { useNearby } from "@/hooks/useNearby";
import NearbyList from "@/components/NearbyList";
import styles from "./page.module.css";

// RadarCanvas uses requestAnimationFrame — disable SSR
const RadarCanvas = dynamic(() => import("@/components/RadarCanvas"), { ssr: false });

const RANGE_MIN = 100;
const RANGE_MAX = 5000;
const RANGE_DEFAULT = 1000;

export default function RadarPage() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [rangeMeters, setRangeMeters] = useState(RANGE_DEFAULT);
  const [notifGranted, setNotifGranted] = useState(false);

  // Load profile from sessionStorage (set on register page)
  useEffect(() => {
    const name = sessionStorage.getItem("er_name");
    const role = sessionStorage.getItem("er_role");
    if (!name) { router.replace("/"); return; }
    setProfile({ name, role: role || "entrepreneur" });
  }, [router]);

  // Request notification permission once
  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission === "granted") { setNotifGranted(true); return; }
    if (Notification.permission === "default") {
      Notification.requestPermission().then((p) => setNotifGranted(p === "granted"));
    }
  }, []);

  // GPS + Firestore write
  const { lat, lng, error: locError, uid } = useLocation(profile);

  // Real-time nearby entrepreneurs
  const user = { lat, lng, uid };
  const { nearby } = useNearby(user, rangeMeters);

  const rangeLabel =
    rangeMeters < 1000
      ? `${rangeMeters} m`
      : `${(rangeMeters / 1000).toFixed(1)} km`;

  const isEntrepreneur = profile?.role === "entrepreneur";

  if (!profile) return null; // redirect in progress

  return (
    <main className={styles.main}>
      {/* Header */}
      <header className={styles.header}>
        <span className={styles.brand}>ENTRERADAR</span>
        <div className={`${styles.pill} ${isEntrepreneur ? styles.pillGreen : styles.pillAmber}`}>
          <span className={styles.pillDot} />
          {isEntrepreneur ? "BROADCASTING" : "SCANNING"}
        </div>
      </header>

      {/* Error banner */}
      {locError && (
        <div className={styles.errorBanner}>⚠ {locError}</div>
      )}

      {/* Notification prompt */}
      {!notifGranted && !locError && (
        <div className={styles.notifBanner}>
          Enable notifications to get alerted when an entrepreneur is nearby.
          <button
            className={styles.notifBtn}
            onClick={() =>
              Notification.requestPermission().then((p) =>
                setNotifGranted(p === "granted")
              )
            }
          >
            Allow
          </button>
        </div>
      )}

      {/* Radar */}
      <div className={styles.radarWrap}>
        <div className={styles.radarCanvas}>
          <RadarCanvas
            userLat={lat}
            userLng={lng}
            peers={nearby}
            rangeMeters={rangeMeters}
          />
        </div>
        <div className={styles.coords}>
          {lat
            ? `${lat.toFixed(5)}, ${lng.toFixed(5)}`
            : "acquiring signal..."}
        </div>
      </div>

      {/* Range slider */}
      <div className={styles.sliderWrap}>
        <div className={styles.sliderHeader}>
          <span className={styles.sliderLabel}>// detection range</span>
          <span className={styles.sliderValue}>{rangeLabel}</span>
        </div>
        <input
          type="range"
          min={RANGE_MIN}
          max={RANGE_MAX}
          step={100}
          value={rangeMeters}
          onChange={(e) => setRangeMeters(Number(e.target.value))}
          className={styles.slider}
        />
        <div className={styles.sliderTicks}>
          <span>100 m</span><span>1 km</span><span>2 km</span><span>5 km</span>
        </div>
      </div>

      {/* Nearby list */}
      <div className={styles.listSection}>
        <div className={styles.listHeader}>
          // nearby entrepreneurs
          <span className={styles.listCount}>
            {nearby.length > 0 ? ` (${nearby.length})` : ""}
          </span>
        </div>
        <NearbyList nearby={nearby} />
      </div>

      {/* Footer */}
      <div className={styles.footer}>
        hello, {profile.name} ·{" "}
        <button
          className={styles.logoutBtn}
          onClick={() => { sessionStorage.clear(); router.replace("/"); }}
        >
          leave radar
        </button>
      </div>
    </main>
  );
}
