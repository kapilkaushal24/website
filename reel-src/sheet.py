import sys, glob
from PIL import Image
fs = sorted(glob.glob(sys.argv[1]), key=lambda f: float(f.replace('\\','/').split('t_')[-1][:-4]))
ims = [Image.open(f).resize((640, 360)) for f in fs]
sheet = Image.new('RGB', (1920, 360 * ((len(ims) + 2) // 3)))
for i, im in enumerate(ims): sheet.paste(im, ((i % 3) * 640, (i // 3) * 360))
sheet.save(sys.argv[2], quality=85)
