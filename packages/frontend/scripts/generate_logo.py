from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

out_dir = Path('public')
out_dir.mkdir(parents=True, exist_ok=True)
img = Image.new('RGB', (512, 512), '#ffffff')
d = ImageDraw.Draw(img)
try:
    font = ImageFont.truetype('arial.ttf', 64)
except OSError:
    font = ImageFont.load_default()

text = 'SALAS'
box = d.textbbox((0, 0), text, font=font)
w, h = box[2] - box[0], box[3] - box[1]
d.text(((512 - w) / 2, (512 - h) / 2 - 40), text, fill='#004c2d', font=font)
text2 = 'MDSG'
box2 = d.textbbox((0, 0), text2, font=font)
w2, h2 = box2[2] - box2[0], box2[3] - box2[1]
d.text(((512 - w2) / 2, (512 - h2) / 2 + 50), text2, fill='#8a1f1f', font=font)

img.save(out_dir / 'logo-salas.jpg', format='JPEG', quality=90)
print('Generated', out_dir / 'logo-salas.jpg')
