"""Makes the site's images lighter: max 1920 px wide, JPEG quality 82, PNG optimised.
A file is replaced only if it gets at least 10 % smaller, so running it again changes nothing."""
import glob, io, os
from PIL import Image, ImageOps

MAX_W = 1920
SKIP = ("assets/images/app/", "assets/images/flags/")
saved = 0
for path in sorted(glob.glob("assets/images/**/*", recursive=True)):
    low = path.lower()
    if not low.endswith((".jpg", ".jpeg", ".png", ".webp")) or path.startswith(SKIP):
        continue
    try:
        old = os.path.getsize(path)
        im = ImageOps.exif_transpose(Image.open(path))
        if im.width > MAX_W:
            im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
        buf = io.BytesIO()
        if low.endswith((".jpg", ".jpeg")):
            im.convert("RGB").save(buf, "JPEG", quality=82, optimize=True, progressive=True)
        elif low.endswith(".webp"):
            im.save(buf, "WEBP", quality=82, method=6)
        else:
            im.save(buf, "PNG", optimize=True)
        new = buf.tell()
        if new < old * 0.9:
            open(path, "wb").write(buf.getvalue())
            saved += old - new
            print(f"{path}: {old // 1024} KB -> {new // 1024} KB")
    except Exception as e:
        print("skip", path, e)
print(f"saved {saved // 1024} KB")
