"""Phone notifications through OneSignal (free). Used by youtube.py (new episode) and event_reminders.py (event starts).
Does nothing when the secrets are missing, so the other scripts keep working without it.
Secrets: ONESIGNAL_APP_ID, ONESIGNAL_API_KEY (App API key). Optional env PUSH_SEGMENT (default "Total Subscriptions").
"""
import json, os, urllib.request


def send(title, message, url, image=None):
    app, key = os.environ.get("ONESIGNAL_APP_ID"), os.environ.get("ONESIGNAL_API_KEY")
    if not app or not key:
        print("push: OneSignal not configured, skipped"); return False
    body = {"app_id": app, "target_channel": "push", "included_segments": [os.environ.get("PUSH_SEGMENT", "Total Subscriptions")],
            "headings": {"en": title[:60]}, "contents": {"en": message[:180]}, "url": url}
    if image:
        body["chrome_web_image"] = image
    req = urllib.request.Request("https://api.onesignal.com/notifications?c=push", data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json", "Authorization": "Key " + key, "User-Agent": "Osu_News (https://osu-news.com)"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            print("push sent:", r.status, title); return True
    except Exception as ex:
        print("push error:", ex); return False
