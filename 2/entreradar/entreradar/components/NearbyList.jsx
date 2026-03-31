import { formatDistance } from "@/lib/geo";
import styles from "./NearbyList.module.css";

export default function NearbyList({ nearby }) {
  if (nearby.length === 0) {
    return (
      <div className={styles.empty}>
        // scanning for entrepreneurs...
        <br />
        <br />
        adjust range or wait for others to join
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {nearby.map((p) => (
        <div key={p.id} className={styles.card}>
          <div className={styles.avatar}>
            {p.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div className={styles.info}>
            <div className={styles.name}>{p.name}</div>
            <div className={styles.dist}>{formatDistance(p.dist)} away · entrepreneur</div>
          </div>
          <div className={styles.ping} />
        </div>
      ))}
    </div>
  );
}
