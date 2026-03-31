"use client";

import { useEffect, useRef, useState } from "react";
import { db, ensureAuth } from "@/lib/firebase";
import { doc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";

/**
 * Tracks the user's GPS position and syncs it to Firestore.
 * Also cleans up the document when the user leaves / closes the tab.
 *
 * @param {{ name: string, role: string }} profile
 * @returns {{ lat: number|null, lng: number|null, error: string|null, uid: string|null }}
 */
export function useLocation(profile) {
  const [position, setPosition] = useState({ lat: null, lng: null });
  const [error, setError] = useState(null);
  const [uid, setUid] = useState(null);
  const watchRef = useRef(null);
  const uidRef = useRef(null);

  useEffect(() => {
    if (!profile?.name) return;

    let cancelled = false;

    async function init() {
      try {
        const user = await ensureAuth();
        if (cancelled) return;
        uidRef.current = user.uid;
        setUid(user.uid);
      } catch (e) {
        setError("Auth failed: " + e.message);
        return;
      }

      if (!navigator.geolocation) {
        setError("Geolocation is not supported by this browser.");
        return;
      }

      watchRef.current = navigator.geolocation.watchPosition(
        async (pos) => {
          if (cancelled) return;
          const { latitude: lat, longitude: lng } = pos.coords;
          setPosition({ lat, lng });

          // Write to Firestore — only entrepreneurs are visible to others
          try {
            await setDoc(
              doc(db, "users", uidRef.current),
              {
                name: profile.name,
                role: profile.role,
                lat,
                lng,
                lastSeen: serverTimestamp(),
                active: true,
              },
              { merge: true }
            );
          } catch (e) {
            console.warn("Firestore write failed:", e.message);
          }
        },
        (err) => {
          setError("Location error: " + err.message);
        },
        { enableHighAccuracy: false, maximumAge: 5000, timeout: 15000 }
      );
    }

    init();

    // Cleanup: mark user inactive when component unmounts / tab closes
    async function cleanup() {
      if (uidRef.current) {
        try {
          await deleteDoc(doc(db, "users", uidRef.current));
        } catch (_) {}
      }
      if (watchRef.current !== null) {
        navigator.geolocation.clearWatch(watchRef.current);
      }
    }

    window.addEventListener("beforeunload", cleanup);

    return () => {
      cancelled = true;
      cleanup();
      window.removeEventListener("beforeunload", cleanup);
    };
  }, [profile?.name, profile?.role]);

  return { ...position, error, uid };
}
