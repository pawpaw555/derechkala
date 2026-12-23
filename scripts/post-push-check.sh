#!/usr/bin/env bash
# בדיקת האתר החי אחרי דחיפה. כלל: נשמר ומוצג הם שני דברים שונים —
# מה שעבר מקומית חייב להיבדק שוב על הדומיין, אחרי שהבנייה הסתיימה.
# השורות שנכשלות כאן לפני הדחיפה הן בדיוק מה שהדחיפה אמורה לתקן.
set -u
cd "$(dirname "$0")/.."
BASE=${BASE:-https://derechkala.online}
ok(){ printf "  %-40s %s\n" "$1" "$2"; }
# עד 22.12.2026 כל שורה כאן רק הודפסה, והסקריפט יצא 0 תמיד: הגמגום
# "תחנת תחנה" היה חי באתר, הודפס כ-1 מול "אמור 0", ועבר. מי שיש לו
# ציפייה קבועה עובר דרך must ומפיל את הסקריפט.
FAIL=0
must(){
  if [ "$3" = "$2" ]; then printf "  ✓ %-38s %s\n" "$1" "$3"
  else FAIL=$((FAIL+1)); printf "  ✗ %-38s %s   ← צפוי: %s\n" "$1" "$3" "$2"; fi
}
echo "═══ בדיקה חיה — $BASE ═══"

python3 -I - "$BASE" <<'PY'
import sys, re, html, subprocess, urllib.parse, collections
sys.path.insert(0, 'scripts'); import sources
base = sys.argv[1]
def enc(s): return urllib.parse.quote(s, safe="-_.!~*'()")
urls = ['/','/map','/line-red','/line-green','/line-purple','/hours','/privacy'] + \
       ['/station/' + enc(s['name']) for s in sources.stations()]
def get(u):
    h = subprocess.run(['curl','-s','--max-time','15',base+u],capture_output=True,text=True).stdout
    c = subprocess.run(['curl','-s','-o','/dev/null','-w','%{http_code}','--max-time','15',base+u],capture_output=True,text=True).stdout
    return c, h
bad_code, bad_canon, titles = [], [], collections.Counter()
for u in urls:
    code, h = get(u)
    if code != '200': bad_code.append((u, code))
    m = re.search(r'<link rel="canonical" href="([^"]+)"', h)
    want = 'https://derechkala.online' + ('' if u == '/' else u)
    got = html.unescape(m.group(1)) if m else None
    if got != want: bad_canon.append((urllib.parse.unquote(u), got))
    t = re.findall(r'<title>([^<]*)</title>', h)
    titles[html.unescape(t[0]) if t else '(אין)'] += 1
dupes = {k: v for k, v in titles.items() if v > 1}
print('  %-40s %d' % ('כתובות שנבדקו', len(urls)))
print('  %-40s %d' % ('קודים שאינם 200', len(bad_code)))
for b in bad_code[:5]: print('      ', b)
print('  %-40s %d' % ('canonical חסר או שגוי', len(bad_canon)))
for b in bad_canon[:5]: print('      ', b)
print('  %-40s %d' % ('כותרות כפולות', len(dupes)))
for k, v in list(dupes.items())[:3]: print('       %dx %s' % (v, k[:60]))
# הסייטמאפ מול מה שבאמת חי
sm = subprocess.run(['curl','-s','--max-time','15',base+'/sitemap-0.xml'],capture_output=True,text=True).stdout
locs = set(html.unescape(x) for x in re.findall(r'<loc>([^<]+)</loc>', sm))
want = set('https://derechkala.online' + ('' if u == '/' else u) for u in urls)
print('  %-40s %d · %d' % ('סייטמאפ מול הכתובות', len(locs), len(want)))
print('  %-40s %s' % ('בסייטמאפ ולא חי', sorted(locs - want)[:2] or 'אין'))
print('  %-40s %s' % ('חי ולא בסייטמאפ', sorted(want - locs)[:2] or 'אין'))
sys.exit(1 if bad_code or bad_canon or dupes or locs != want else 0)
PY
[ $? -eq 0 ] || FAIL=$((FAIL+1))

must "/station/<שטות>" "404" "$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "$BASE/station/zzz")"
must "/hours 15:40 · 19:45" "0 · 0" "$(curl -s --max-time 15 $BASE/hours | grep -o '15:40' | wc -l | tr -d ' ') · $(curl -s --max-time 15 $BASE/hours | grep -o '19:45' | wc -l | tr -d ' ')"
must "תחנת תחנה (גמגום)" "0" "$(curl -s --max-time 15 "$BASE/station/%D7%AA%D7%97%D7%A0%D7%94%20%D7%9E%D7%A8%D7%9B%D7%96%D7%99%D7%AA%20%D7%A4%D7%AA%D7%97%20%D7%AA%D7%A7%D7%95%D7%95%D7%94" | grep -c 'תחנת תחנה')"
ok "רכבת ישראל בעמוד קריית אריה" "$(curl -s --max-time 15 "$BASE/station/%D7%A7%D7%A8%D7%99%D7%99%D7%AA%20%D7%90%D7%A8%D7%99%D7%94" | grep -c 'חיבור לרכבת ישראל')"
ok "שעות פעילות בהאדר של עמוד תחנה" "$(curl -s --max-time 15 "$BASE/station/%D7%90%D7%91%D7%90%20%D7%94%D7%9C%D7%9C" | grep -o 'href="/hours"' | wc -l | tr -d ' ')"

must "/hours אומר גוש דן · ולא ירושלים" "כן · כן" "$(H=$(curl -s --max-time 15 $BASE/hours); echo "$H" | grep -q 'בגוש דן</strong>' && printf כן || printf לא; printf ' · '; echo "$H" | grep -q 'הן לא מתאימות לרכבת הקלה בירושלים' && printf כן || printf לא)"
must "מקרא /map: טקסט ולא קישור" "0" "$(curl -s --max-time 15 "$BASE/map" | grep -oE '<a [^>]*href="/line-(green|purple)"' | wc -l | tr -d ' ')"

# ── מדידה פתוחה שדורשת דפדפן — לא בקרה ─────────────────────────
# הסקריפט הזה בנוי על curl, ו-LCP אינו נמדד מ-curl. לכן זאת תזכורת
# מודעת ולא שורה שיכולה להיכשל, והיא רשומה כך כדי שלא תיראה כבדיקה.
# היא יושבת כאן ולא רק ב-open-items כי כאן היא מופיעה בדיוק ברגע שבו
# אפשר למדוד: אחרי שהבנייה החיה הסתיימה.
cat <<'LCP'

  ── למדוד בדפדפן, לא נבדק כאן ──
      LCP בעמוד תחנה, מול קו הבסיס 4.1 שניות (open-items סעיף 6).
      ב-03.11 נוספה מפה לעמוד התחנה, והיא האלמנט התוכני הגדול במסך
      הראשון: 164,500 px² במסך 1440 ו-99,750 בנייד. ההערכה היא שהיא
      תהפוך לאלמנט ה-LCP ב-34 עמודי התחנה — הערכה משטח ומיקום, לא
      מדידה. ההחלטה ב-03.11 הייתה להשאיר עד שיימדד.

      https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fderechkala.online%2Fstation%2F%25D7%2590%25D7%2591%25D7%2590%2520%25D7%2594%25D7%259C%25D7%259C

      אם LCP עלה מעל 4.1 — להוריד את המפה מתחת לתכנון הנסיעה.
      אם לא — לסגור את הסעיף עם המספר ועם חלון הזמן שלו.
LCP

[ "$FAIL" -eq 0 ] || { echo "  ✗ $FAIL שורות נכשלו"; exit 1; }
