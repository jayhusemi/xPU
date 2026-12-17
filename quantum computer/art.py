"""Draw original schematic plates and silent captioned H.264 lessons."""
from functools import lru_cache
from math import cos, sin, pi, exp
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import subprocess
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont
from lessons import lessons

OUT = Path("media")
OUT.mkdir(exist_ok=True)
bg, grid, mint, amber, white, blue = "#072936", "#184350", "#55dfc5", "#ffbf65", "#f5f3e7", "#88b9e3"
fonts = Path("/System/Library/Fonts/Supplemental")


@lru_cache(None)
def font(n, bold=False):
    return ImageFont.truetype(str(fonts / ("Arial Bold.ttf" if bold else "Arial.ttf")), n)


def plate(k, t=.35):
    im = Image.new("RGB", (960, 348), bg)
    d = ImageDraw.Draw(im)

    def line(pts, c=mint, w=3):
        d.line(pts, fill=c, width=w, joint="curve")

    def circle(x, y, r, c=mint, fill=None, w=3):
        d.ellipse((x-r, y-r, x+r, y+r), fill=fill, outline=c, width=w)

    def dot(x, y, r=10, c=mint):
        for i, col in [(2.2, grid), (1, c), (.46, white)]:
            circle(x, y, i*r, col, col)

    def text(x, y, s, c=white, n=22):
        d.text((x, y), s, fill=c, font=font(n, True), anchor="mm")

    def box(x, y, w, h, c=mint):
        d.rounded_rectangle((x-w/2, y-h/2, x+w/2, y+h/2), 9, grid, c, 3)

    def wave(x, y, length, a=18, c=amber):
        line([(x+i, y+a*sin(i*.13-t*4*pi)) for i in range(length)], c, 4)

    for x in range(30, 960, 30):
        for y in range(25, 348, 30):
            circle(x, y, 1, grid, grid)
    a = 2*pi*t
    if k == "circuit":
        wave(60, 157, 217, 32)
        line([(278, 157), (355, 157)])
        for x in [395, 535]:
            box(x, 157, 80, 152)
        line([(435, 157), (495, 157)], amber, 5)
        for h in [-1, 1]:
            line([(452, 157-h*13), (478, 157+h*13)], white)
        for i, y in enumerate([236, 150, 77]):
            line([(658, y), (824, y)], blue)
            text(855, y, str(i))
        dot(745, 193 + 43*cos(a), 14, amber)
        labels = ["Microwave pulse", "Pads + junction", "Energy levels"]
    elif k in ["ion", "molecule"]:
        ions = k == "ion"
        for y in [52, 254]:
            box(480, y, 772, 30, blue)
        xs = [240, 400, 560, 720] if ions else [295, 665]
        wave(xs[0], 154, xs[-1]-xs[0], 10, blue)
        for i, x in enumerate(xs):
            y = 154+18*sin(a) if ions else 154
            if ions:
                line([(x-60, 73), (x, y)], amber)
                dot(x, y, 14)
                text(x, y+51, "+", amber, 28)
            else:
                circle(x, y, 70, blue)
                for j in [-1, 1]:
                    dot(x+28*j*cos(a), y+28*j*sin(a), 14, amber if j==1 else mint)
        if not ions:
            dot(480-93*cos(a), 154, 8, amber)
        labels = ["Electric trap", "Shared vibration", "Charged ions"] if ions else ["Molecule A", "Dipole exchange", "Molecule B"]
    elif k == "atom":
        for x in [213, 392, 571, 750]:
            for y in [71, 162, 253]:
                circle(x, y, 30, grid)
                dot(x, y, 10, amber if (x,y)==(392,162) else mint)
        for r in (66, 94, 126):
            circle(392, 162, r+9*sin(a), amber, w=2)
        line([(392, 162), (571, 162)], white, 2)
        text(482, 142, "d")
        labels = ["Tweezer sites", "Interaction range", "Spacing d"]
    elif k == "photon":
        line([(64, 162), (258, 162), (258, 64), (676, 64), (676, 162), (701, 162)])
        line([(258, 162), (258, 257), (676, 257), (676, 162)], blue)
        for x in (258, 676):
            line([(x-28, 198), (x+28, 126)], white, 8)
        box(468, 64, 78, 46, amber)
        text(468, 111, "delay", amber, 18)
        for y in [64, 257]:
            dot(289+351*t, y, 8)
        for sign, lab in [(-1, "A"), (1, "B")]:
            y = 162+sign*76
            line([(701,162), (763,y), (817,y)], mint if sign==1 else blue)
            circle(815, y, 23, amber, grid)
            text(815, y, lab)
            text(892, y, f"{50*(1-sign*cos(a)):.0f}%",amber)
        labels = ["Splitter", "Two paths", "Output ports"]
    elif k in ["cv", "cat"]:
        line([(100, 155), (860, 155)], blue, 2)
        line([(480, 20), (480, 284)], blue, 2)
        if k == "cv":
            r = .5-.45*cos(a)
            for radius in (22, 46, 72, 104):
                x, y = radius*exp(r), radius*exp(-r)
                d.ellipse((480-x, 155-y, 480+x, 155+y), outline=mint, width=3)
            text(508, 30, "X", amber)
            text(860, 129, "P", amber)
            labels = ["Noise contours", "X narrows", "P broadens"]
        else:
            for sign in [-1, 1]:
                x = 480+sign*(181-60*cos(a))
                for radius in [25, 45, 66, 88]:
                    circle(x, 155, radius, amber if sign==1 else mint)
                text(x, 155, "0" if sign<0 else "1")
            wave(418, 155, 124, 29)
            labels = ["Packet 0", "Relative phase", "Packet 1"]
    elif k in ["spin", "lattice"]:
        for x in [300, 660]:
            line([(x+i, 241-187*(i/172)**2) for i in range(-172,173)], mint, 5)
        if k == "spin":
            for i in range(7):
                box(150+i*110, 41, 92, 32, blue)
            for sign in [-1,1]:
                x=480+sign*180
                y=165+sign*34*cos(a)
                dot(x, 165, 14)
                line([(x, 165), (x, y)], amber, 5)
                back = -9 if y>165 else 9
                line([(x-8,y+back), (x,y), (x+8,y+back)], amber, 4)
            labels = ["Quantum dot", "Tunable barrier", "Spin readout"]
        else:
            for sign in [-1,1]:
                dot(480+180*sign, 166, 17-sign*12*cos(a), amber)
            line([(365, 128), (595, 128)], blue, 2)
            labels = ["Left well", "Tunneling", "Right well"]
    elif k == "diamond":
        for i in range(5):
            for j in range(3):
                x, y = 147+90*i+34*(j%2), 65+88*j
                if j<2:
                    line([(x, y), (x+34*(-1)**j, y+88)], blue, 2)
                if i<4:
                    line([(x,y), (x+90,y)], blue, 2)
                if (i,j) == (2,1):
                    circle(x,y,23,amber)
                else:
                    dot(x,y,12,amber if (i,j)==(1,1) else mint)
        line([(350, 12), (361, 153)], mint, 5)
        for s in [-1,0,1]:
            dot(390+343*t,153+s*72*t,8,amber)
        box(788,153,55,202,amber)
        labels = ["Crystal", "N + vacancy", "Light collector"]
    elif k == "nmr":
        for sign in [-1,1]:
            box(340,153+sign*109,510,38,blue)
        for x in (153, 242, 331, 420, 509):
            for y in (115, 187):
                dot(x,y,7)
                line([(x,y),(x+28*sin(a),y-28*cos(a))],amber,4)
        line([(618+i, 151+73*exp(-i/164)*sin(i*.25-a)) for i in range(270)],mint,4)
        labels = ["Magnet", "Many molecules", "Coil signal"]
    elif k == "anneal":
        h = t
        def energy(x):
            u = (x-480)/240
            return 216-(30+25*h)*(u**4+(1-2.7*h)*u*u+.25*u*h)
        line([(x,energy(x)) for x in range(155,806)],mint,5)
        x=min(range(155,806),key=lambda x:-energy(x))
        dot(x,energy(x)-19,10,amber)
        text(483, 42, "Lower cost is farther down", blue)
        labels = ["Candidate A", "Changing cost", "Candidate B"]
    elif k == "topo":
        for x in (300, 660):
            box(x,154,308,58,blue)
            for s in [-1,1]:
                dot(x+s*137,154,17,amber)
            d.arc((x-137, 65, x+137, 242),180,360,fill=mint,width=4)
            text(x, 231, "Even" if cos(a)>0 else "Odd")
        labels = ["Endpoint pair", "Joint parity", "Endpoint pair"]
    elif k == "surface":
        d.rectangle((83,167,876,214),grid)
        line([(83,167),(876,167)],blue,5)
        for i in range(8):
            box(160+91*i,245,75,38,amber if int(t*8)==i else mint)
        dot(160+t*637,128,14,amber)
        text(480,62,"Electron above a helium film")
        labels = ["Source", "Gate electrodes", "Sensor"]
    else:
        raise KeyError(k)
    for i,s in enumerate(labels):
        text(164+316*i,315,s,white,21)
    return im


def render(pair):
    num, (key, data) = pair
    still = OUT / (key+".png")
    movie = OUT / (key+".mp4")
    plate(key).save(still)
    fps, seconds = 12, 7
    cmd = [imageio_ffmpeg.get_ffmpeg_exe(), "-loglevel", "error", "-y", "-f", "rawvideo",
           "-pix_fmt", "rgb24", "-s", "960x540", "-r", str(fps), "-i", "-", "-c:v", "libx264",
           "-threads", "2", "-pix_fmt", "yuv420p", "-crf", "21", "-movflags", "+faststart", str(movie)]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
        for j, (caption, _) in enumerate(data["steps"]):
            frame = Image.new("RGB",(960,540),bg)
            d = ImageDraw.Draw(frame)
            d.text((32,24), f"{num:02}   /   {data['title']}", font=font(26, True), fill=white)
            d.text((925,24), f"STEP   {j+1}   /   3", font=font(21,True), fill=mint, anchor="ra")
            d.rectangle((0,414,960,540), fill="#103c49")
            lines = [""]
            for word in caption.split():
                trial = (lines[-1]+" "+word).strip()
                if d.textlength(trial,font=font(28, True))>888:
                    lines.append(word)
                else:
                    lines[-1] = trial
            assert len(lines)<=2, lines
            d.multiline_text((480,472),"\n".join(lines),font=font(28,True),anchor="mm",align="center",fill=white,spacing=7)
            for n in range(fps*seconds):
                t = n/(fps*seconds)
                frame.paste(plate(key,t), (0,65))
                d.rectangle((0,534,960*(j+t)/3,539),fill=amber)
                encoder.stdin.write(frame.tobytes())
        encoder.stdin.close()
        assert encoder.wait()==0
    print(key, movie.stat().st_size, flush=True)


if __name__ == "__main__":
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(render, enumerate(lessons.items(), 1)))
