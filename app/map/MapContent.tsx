"use client";
import Link from "next/link";
import { useTheme } from "../lib/useTheme";
import { STATIONS, LINE_LENGTH_KM } from "../lib/data";
import MapClient from "./MapClient";

const cities = ["פתח תקווה", "בני ברק", "רמת גן", "תל אביב", "בת ים"];

/** `typeBreakdown` נגזר ב-page.tsx. ראו STATION_TYPE_BREAKDOWN. */
export default function MapContent({ typeBreakdown }: { typeBreakdown: string }) {
  const { t } = useTheme();

  return (
    
    <>
    {/* Breadcrumbs + intro */}
      <nav aria-label="breadcrumb" style={{ fontSize: 12, marginBottom: 16, display: "flex", alignItems: "center", gap: 6 }}>
        <Link href="/" style={{ color: t.muted, textDecoration: "none" }}>ראשי</Link>
        <span style={{ color: t.muted }}>›</span>
        <span style={{ color: t.text }}>מפת הרכבת הקלה</span>
      </nav>
      <p className="map-prose" style={{ fontSize: 15, lineHeight: 1.7, marginBottom: 24, color: t.muted }}>
        מפה אינטראקטיבית של כל תחנות הקו האדום של הרכבת הקלה בגוש דן — מתחנה מרכזית פתח תקווה ועד הקוממיות בבת ים. לחצו על תחנה לפרטים נוספים.
      </p>
      {/* Map client */}
      <MapClient />

      {/* מקרא הקווים. טקסט ולא קישור, בכוונה: הלחיצות עליו נראות כמו
          ניסיון להדליק את הקו על המפה, לא לעבור עמוד. open-items סעיף כ.א. */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 4, background: "#b04050", borderRadius: 2 }} />
            <span style={{ fontSize: 14, fontWeight: 500, color: t.text }}>קו אדום — פעיל · 34 תחנות</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 4, background: "#3a9060", borderRadius: 2, opacity: 0.5 }} />
            <span style={{ fontSize: 14, color: t.muted }}>קו ירוק — בבנייה · חלק דרומי מתוכנן ל-2028</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 4, background: "#6a52a8", borderRadius: 2, opacity: 0.5 }} />
            <span style={{ fontSize: 14, color: t.muted }}>קו סגול — בבנייה · צפוי יוני 2028</span>
          </div>
        </div>
      </div>

      {/* Station list by city */}
      <h2 style={{ fontSize: 18, fontWeight: 700, color: t.text, marginBottom: 16 }}>כל תחנות הקו האדום</h2>
      {cities.map(city => {
        const cityStations = STATIONS.filter(s => s.city === city);
        if (cityStations.length === 0) return null;
        return (
          <div key={city} style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, letterSpacing: "0.04em", color: t.muted }}>{city}</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {cityStations.map(s => (
                <Link
                  key={s.name}
                  href={`/station/${encodeURIComponent(s.name)}`}
                  style={{
                    background: t.card, border: `1px solid ${t.border}`,
                    borderRadius: 10, padding: "12px 16px",
                    display: "flex", alignItems: "center", gap: 10,
                    textDecoration: "none",
                  }}
                >
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#b04050", flexShrink: 0 }} />
                  <span style={{ fontSize: 14, fontWeight: 500, color: t.text }}>{s.name}</span>
                </Link>
              ))}
            </div>
          </div>
        );
      })}

      {/* FAQ */}
      <h2 style={{ fontSize: 18, fontWeight: 700, color: t.text, marginBottom: 16, marginTop: 32 }}>שאלות נפוצות</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {[
          { q: "איפה עובר הקו האדום?", a: `הקו האדום עובר מתחנה מרכזית פתח תקווה דרך בני ברק, רמת גן ומרכז תל אביב ועד הקוממיות בבת ים. האורך הכולל הוא כ-${LINE_LENGTH_KM} ק"מ עם ${STATIONS.length} תחנות.` },
          { q: "כמה תחנות יש בקו האדום?", a: `${STATIONS.length} תחנות, מתוכן ${typeBreakdown}.` },
          { q: "האם הקו הירוק פעיל?", a: "לא. הקו הירוק בבנייה. החלק הדרומי, מראשון לציון עד לוינסקי, מתוכנן לפי נת\"ע ל-2028, והקו המלא עד הרצליה ל-2030. יש דיווחים על דחייה אפשרית של החלק הדרומי ל-2029." },
          { q: "האם הקו הסגול פעיל?", a: "לא. הקו הסגול נמצא בבנייה וצפוי לפתיחה ביוני 2028." },
          { q: "איך מוצאים את התחנה הקרובה אליי?", a: "לחצו על הכפתור \"מצא את התחנה הקרובה אליי\" ואפשרו גישה למיקום. אפשר גם להקליד בשדה החיפוש כל רחוב, עיר או מקום מוכר — גם את היעד שאליו אתם רוצים להגיע — והאתר יציג את התחנה הקרובה אליו." },
          { q: "אפשר ללחוץ על המפה כדי לראות איזו תחנה קרובה למקום מסוים?", a: "כן. לחיצה על כל מקום במפה מסמנת אותו בפין, מציגה את שם הרחוב והעיר שם, ואומרת איזו תחנה הקרובה אליו ביותר, מה המרחק וכמה דקות הליכה. זה עובד גם על מקום שאין בו תחנה — למשל היעד שאליו אתם רוצים להגיע. לחיצה על סמן של תחנה פותחת את כרטיס התחנה כרגיל." },
        ].map(({ q, a }, i) => (
          <details key={i} style={{
            background: t.card, border: `1px solid ${t.border}`,
            borderRadius: 12, padding: "14px 18px", cursor: "pointer",
          }}>
            <summary style={{
              fontSize: 15, fontWeight: 600, color: t.text,
              listStyle: "none", display: "flex",
              justifyContent: "space-between", alignItems: "center",
            }}>
              {q}
              <span style={{ fontSize: 18, fontWeight: 300, color: t.muted }}>+</span>
            </summary>
            <p style={{ fontSize: 14, lineHeight: 1.8, marginTop: 10, color: t.muted }}>{a}</p>
          </details>
        ))}
      </div>

      {/* Disclaimer */}
      <div style={{ marginTop: 24, padding: 14, background: t.card, border: `1px solid ${t.border}`, borderRadius: 10 }}>
        <p style={{ fontSize: 11, lineHeight: 1.7, color: t.muted }}>
          מיקומי התחנות במפה הם משוערים. לניווט מדויק השתמשו באפליקציית דנקל הרשמית. מידע כללי לא רשמי שעשוי להשתנות.
        </p>
      </div>
    </>
  );
}