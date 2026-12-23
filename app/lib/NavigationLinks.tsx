"use client";
import { Station } from "./data";
import { useTheme } from "./useTheme";

// קישור ניווט אוניברסלי של Google Maps. נפתח באפליקציית המפות שמותקנת
// במכשיר, ובדסקטופ בדפדפן. origin מושמט כשאין מיקום — המפות משלימות
// אותו מהמכשיר עצמו.
//
// `onward` הופך את הכיוון: מהתחנה אל המקום. מי שהקליד יעד יורד מהרכבת
// בתחנה הזאת וצריך להמשיך ממנה; עד 23.12.2026 הוא קיבל ניווט מהיעד
// אל התחנה (open-items כב).
type Point = { lat: number; lng: number };
function dirUrl(station: Station, mode: string, from?: Point | null, onward?: Point | null) {
  const destination = onward ?? station;
  const origin = onward ? station : from;
  const params = new URLSearchParams({
    api: "1",
    destination: `${destination.lat},${destination.lng}`,
    travelmode: mode,
  });
  if (origin) params.set("origin", `${origin.lat},${origin.lng}`);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

const MODES: { mode: string; label: string; icon: string }[] = [
  { mode: "walking", label: "ברגל", icon: "🚶" },
  { mode: "transit", label: "תחבורה ציבורית", icon: "🚌" },
  { mode: "driving", label: "ברכב", icon: "🚗" },
  { mode: "bicycling", label: "באופניים", icon: "🚲" },
];

export default function NavigationLinks({
  station,
  from,
  onward,
  compact,
  transitFirst,
}: {
  station: Station;
  from?: Point | null;
  /** היעד שאחרי התחנה. כשנמסר, הניווט יוצא מהתחנה ו-`from` אינו נקרא. */
  onward?: Point | null;
  compact?: boolean;
  /** במרחקים גדולים הליכה אינה רלוונטית — תחבורה ציבורית מוצגת ראשונה. */
  transitFirst?: boolean;
}) {
  const { t } = useTheme();
  const modes = transitFirst
    ? [...MODES].sort((a, b) => Number(b.mode === "transit") - Number(a.mode === "transit"))
    : MODES;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {modes.map(({ mode, label, icon }) => (
        <a
          key={mode}
          href={dirUrl(station, mode, from, onward)}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            background: t.resultBg, border: `1px solid ${t.border}`,
            borderRadius: 9, padding: compact ? "7px 11px" : "9px 14px",
            fontSize: compact ? 12 : 13, fontWeight: 500, color: t.text,
            textDecoration: "none", flex: compact ? "0 0 auto" : "1 1 auto",
            justifyContent: "center",
          }}
        >
          <span aria-hidden="true">{icon}</span>
          <span>{label}</span>
        </a>
      ))}
    </div>
  );
}
