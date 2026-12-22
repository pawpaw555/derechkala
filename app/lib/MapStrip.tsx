"use client";
import { useTheme } from "./useTheme";

/** מצב הפתיחה של השכבות. המפה והממלא-מקום קוראים מכאן, כדי שגובהם יהיה זהה. */
export const DEFAULT_LAYERS = { poi: true, rail: true, track: false };
export type MapLayers = typeof DEFAULT_LAYERS;

/**
 * הרצועה שמעל המפה: מקרא ומתגי שכבות.
 *
 * היא יושבת בקובץ משלה כי שני צרכנים מציירים אותה — `Map` עצמה,
 * ו-`MapLoading` ששומר לה מקום לפני ש-Leaflet נטענת. הגובה שלה תלוי
 * בגלישת השורות ולכן ברוחב המסך, ומספר קשיח היה מחזיר את הקפיצה.
 *
 * הרצועה הזאת הייתה טקסט אפור בן 11 פיקסלים על רקע קבוע בהיר — גם במצב
 * כהה. היא נשארה מפתח בלבד: המשתמש דיווח שהוא לא מבחין בה, ורמז שיושב
 * מחוץ למפה לא נקרא כשהעין על המפה. הקריאה לפעולה עברה לתוך המפה עצמה.
 */
export default function MapStrip({ layers, onToggle, pickPoint }: {
  layers: MapLayers;
  onToggle?: (key: keyof MapLayers) => void;
  pickPoint?: boolean;
}) {
  const { t } = useTheme();
  return (
    <>
      <style>{`
        /**
         * תיבת סימון שנראית כמתג. בעל האתר דיווח ב-10.11.2026 ש"לא ברור
         * בכלל שזה מתגים" — והוא צדק: תיבת סימון קטנה ליד נקודת מקרא
         * נקראת כמו חלק מהמקרא, לא כמו פקד. הסמנטיקה נשארת של תיבת
         * סימון (רווח וקורא מסך עובדים בלי קוד), רק המראה השתנה.
         * ובלי גרש אחורי כאן: הוא סוגר את תבנית הסגנון ומפיל את הקומפילציה.
         */
        .lyr {
          appearance: none; -webkit-appearance: none;
          width: 30px; height: 17px; border-radius: 999px;
          background: ${t.border}; position: relative; margin: 0;
          cursor: pointer; flex-shrink: 0;
          transition: background 0.18s ease;
        }
        .lyr::after {
          content: ""; position: absolute; top: 2px; right: 2px;
          width: 13px; height: 13px; border-radius: 50%;
          background: #ffffff; box-shadow: 0 1px 2px #0003;
          transition: transform 0.18s ease;
        }
        .lyr:checked { background: #b04050; }
        /* RTL: הידית יושבת מימין כשכבוי ונעה שמאלה כשדלוק. */
        .lyr:checked::after { transform: translateX(-13px); }
        @media (prefers-reduced-motion: reduce) {
          .lyr, .lyr::after { transition: none; }
        }
      `}</style>
      <div style={{
        display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap",
        // ממורכז מ-10.11.2026, לבקשת בעל האתר: הרצועה יושבת מעל מפה
        // ממורכזת, ושורה שנצמדת לימין נראית כמו שארית ולא ככותרת שלה.
        justifyContent: "center",
        padding: "9px 12px", background: t.card,
        borderBottom: `1px solid ${t.border}`,
        fontSize: 12, fontFamily: "'Rubik', sans-serif", direction: "rtl",
      }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: t.text, fontWeight: 500 }}>
          <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#b04050", display: "inline-block" }} />
          תחנה
        </span>
        {/*
            שתי השכבות שאפשר לכבות הן **הכיסוי**, לא התוכן: המשתמש ביקש
            להסתיר את מה שהוא לא רוצה לראות, והתחנות הן מה שהמפה מראה.
            לכן "תחנה" נשאר מפתח, ושני אלה כפתורים.

            **וזאת הכרעה ולא השמטה:** השאלה הועלתה לבעל האתר ב-10.11.2026
            עם ההנמקה הזאת, והוא בחר להשאיר את התחנות גלויות תמיד. מתג
            שלישי אינו "השלמה" של הסדרה — הוא ביטול של מה שהמפה היא.

            תיבת סימון ולא כפתור-מצב: זאת הסמנטיקה המדויקת של
            "הצג/הסתר שכבה", הרווח עובד בלי קוד מקלדת, וכלל המיקוד
            ב-globals.css כבר חל על שדות קלט. כפתור-המצב היחיד באתר
            נשאר זה של הערכה הכהה, ושורת הבלוק שסופרת אותם שומרת על כך.

            **ושתי המילים שהיו כאן קודם הפילו את הבלוק.** כתבתי בהערה
            הזאת את שמות שתי התכונות שהשורות האלה סופרות, והן נספרו
            כאילו היו קוד: 1·0·9 הפך ל-1·1·9, ו-1·2·1 הפך ל-1·2·3.
            אותה מלכודת של הערת ה-JSX שהפילה את סריקת הזמנים הקשיחים,
            פעם שלישית. התיקון האמיתי אינו "לא לכתוב את המילה" אלא
            שהסריקות מדלגות על הערות JSX — וזה מה שנעשה.
        */}
        {([
          { key: "poi" as const, label: "מוקד עניין", swatch: { background: "#2563eb", transform: "rotate(45deg)" } },
          { key: "rail" as const, label: "רכבת ישראל", swatch: { background: "#334155" } },
          { key: "track" as const, label: "מסילת הרכבת", swatch: { background: "#334155", height: 3, width: 14, opacity: 0.6 } },
        ]).map(l => (
          <label key={l.key} style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            color: t.text, fontWeight: 500, cursor: "pointer",
            opacity: layers[l.key] ? 1 : 0.45,
            transition: "opacity 0.15s ease",
          }}>
            <input
              type="checkbox"
              checked={layers[l.key]}
              onChange={() => onToggle?.(l.key)}
              className="lyr"
            />
            <span style={{ width: 9, height: 9, display: "inline-block", ...l.swatch }} />
            {l.label}
          </label>
        ))}
        {/* הרמז תלוי ביכולת: מפה בלי pickPoint אינה עונה ללחיצה על
            הרקע, ורמז שמבטיח התנהגות שאינה קיימת גרוע מאין רמז. */}
        <span style={{ color: t.muted }}>
          {pickPoint ? "לחצו על תחנה, או על כל מקום במפה." : "לחצו על שם או על נקודה לפרטים."}
        </span>
      </div>
    </>
  );
}
