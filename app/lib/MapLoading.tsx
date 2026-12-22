"use client";
import MapStrip, { DEFAULT_LAYERS } from "./MapStrip";
import { useTheme } from "./useTheme";

/**
 * שומר למפה את מקומה עד ש-Leaflet נטענת.
 *
 * בלעדיו `dynamic` עם `ssr: false` מציירת כלום, המקרא ורשימת התחנות עולים
 * לראש המסך, ואז המפה נכנסת ודוחפת אותם למטה: CLS 0.188 בנייד ו-0.175
 * בשולחני, נמדד 22.12.2026. הרצועה כאן היא אותה רצועה ולא העתק, ולכן
 * הגובה זהה בכל רוחב. היא מוסתרת ולא מוצגת, כי מתג שאינו עונה גרוע
 * ממתג שעוד לא הופיע.
 */
export default function MapLoading({ pickPoint }: { pickPoint?: boolean }) {
  const { t } = useTheme();
  return (
    <div aria-hidden="true" style={{ background: t.card }}>
      <div style={{ visibility: "hidden" }}>
        <MapStrip layers={DEFAULT_LAYERS} pickPoint={pickPoint} />
      </div>
      <div style={{
        height: "var(--map-h, 350px)", display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 13, color: t.muted, fontFamily: "'Rubik', sans-serif",
      }}>טוען מפה…</div>
    </div>
  );
}
