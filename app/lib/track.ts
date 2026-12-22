/**
 * ספירת הצלחות ב-Google Analytics: לא איפה לחצו, אלא אם מצאו.
 *
 * עד 22.12.2026 נמדדו צפיות ולחיצות בלבד, ומי שהתקרב במפה עד שמצא
 * תחנה נראה כמו מי שנטש. הספים וההחלטות: open-items סעיף כא.
 *
 * **נשלח שם הפעולה בלבד.** לא הטקסט שהוקלד, לא קואורדינטה ולא שם
 * תחנה — תחנה שנמצאה לפי מיקום היא רמז למיקום. עמוד הפרטיות מבטיח
 * את זה, ולכן אין כאן פרמטר שדרכו אפשר לשלוח יותר.
 *
 * ההבחנה (מיקום / הקלדה / מפה) יושבת בשם ולא בפרמטר, כי Analytics
 * מציג פרמטרים מותאמים רק אחרי הגדרה ידנית, ולא רטרואקטיבית.
 */
export type Goal =
  | "dk_search"         // התחילו להקליד בשדה חיפוש
  | "dk_nearest_gps"    // תחנה קרובה, לפי מיקום המכשיר
  | "dk_nearest_typed"  // תחנה קרובה, לפי מקום שנבחר או הוקלד
  | "dk_nearest_maptap" // תחנה קרובה, לפי לחיצה על המפה
  | "dk_map_names"      // התקרבו במפה עד ששמות התחנות נדלקו
  | "dk_station_card"   // נפתח כרטיס תחנה על המפה
  | "dk_trip"           // הוצגה נסיעה
  | "dk_trip_none";     // הוצג "אין רכבת" לזמן שנבחר

const sent = new Set<string>();

/** כל פעולה נספרת פעם אחת לעמוד בכל טעינה, כדי שהקלדה או שינוי שעה לא ינפחו. */
export function track(goal: Goal): void {
  if (typeof window === "undefined") return;
  // gtag נוצר רק על הדומיין החי (layout.tsx). בלעדיו אין שליחה ואין סימון.
  const gtag: unknown = Reflect.get(window, "gtag");
  if (typeof gtag !== "function") return;
  const key = `${goal}|${window.location.pathname}`;
  if (sent.has(key)) return;
  sent.add(key);
  gtag("event", goal);
}
