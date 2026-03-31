"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [role, setRole] = useState("entrepreneur");
  const [error, setError] = useState("");

  function handleStart() {
    if (!name.trim()) {
      setError("Enter your name to continue.");
      return;
    }
    // Persist to sessionStorage — radar page reads this
    sessionStorage.setItem("er_name", name.trim());
    sessionStorage.setItem("er_role", role);
    router.push("/radar");
  }

  return (
    <main className={styles.main}>
      {/* Logo */}
      <div className={styles.logo}>
        <div className={styles.logoMark}>
          <div className={styles.logoPulse} />
        </div>
        <h1 className={styles.logoTitle}>ENTRERADAR</h1>
        <p className={styles.logoSub}>proximity network</p>
      </div>

      {/* Card */}
      <div className={styles.card}>
        <div className={styles.cardTitle}>// create profile</div>

        <div className={styles.inputGroup}>
          <label className={styles.label}>Your Name</label>
          <input
            className={styles.input}
            type="text"
            placeholder="e.g. Arjun Kumar"
            maxLength={32}
            value={name}
            onChange={(e) => { setName(e.target.value); setError(""); }}
            onKeyDown={(e) => e.key === "Enter" && handleStart()}
          />
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label}>I am a…</label>
          <div className={styles.roleGrid}>
            {[
              { value: "entrepreneur", icon: "🚀", label: "Entrepreneur" },
              { value: "explorer", icon: "👤", label: "Explorer" },
            ].map((r) => (
              <button
                key={r.value}
                className={`${styles.roleBtn} ${role === r.value ? styles.roleSelected : ""}`}
                onClick={() => setRole(r.value)}
              >
                <span className={styles.roleIcon}>{r.icon}</span>
                <span className={styles.roleLabel}>{r.label}</span>
              </button>
            ))}
          </div>
          <p className={styles.roleHint}>
            {role === "entrepreneur"
              ? "Others will see you on their radar."
              : "You'll spot entrepreneurs nearby — invisibly."}
          </p>
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <button className={styles.btnPrimary} onClick={handleStart}>
          Initialize Radar →
        </button>
      </div>
    </main>
  );
}
