"""What is in each photograph, from back to front, how far off (0: with the one who receives, 1: with the one who gives) and how much light it is given."""
import numpy as np, cv2


def light(c): return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)

def boy(Scene, ease, k):
    s = Scene('boy', 'photos/boy.jpg', (-300, 20, 1580, 1067), k, R=30, far=34)
    x, y = s.x, s.y
    A = s.alpha
    body = np.float32(0.86 + 0.14 * ease(1330, 1200, x))
    s.layer(A('giver'), 1.0, 1.12)
    s.layer(A('other'), 1.7, 1.1)
    s.layer(A('bag'), 1.7, 1.1)
    # (at his right, his hair and his shoulder are told by their dark from the pale cloth behind: the matte is ragged there)
    X, Y = np.meshgrid(np.arange(s.w) / k, np.arange(s.h) / k)
    hair = ease(712, 724, X) * ease(800, 790, X) * ease(135, 150, Y) * ease(345, 330, Y)
    shoulder = ease(712, 724, X) * ease(905, 890, X) * ease(480, 495, Y) * ease(640, 620, Y)
    him = A('boy')
    near = ease(21 * k, 15 * k, cv2.distanceTransform(np.uint8(him < .6), cv2.DIST_L2, 5))
    dark = cv2.GaussianBlur(np.float32(s.im.mean(2)), (0, 0), .6 * k)
    him = np.maximum(him, np.float32(ease(.5, .3, dark) * hair * near))
    him = him + (ease(.25, .75, cv2.GaussianBlur(him, (0, 0), 2.2 * k)) - him) * np.float32(shoulder)
    s.layer(np.float32(him), 0.34 * ease(640, 900, x) * ease(640, 720, y), 1.12)
    s.layer(A('gift'), 0.30 + 0.12 * ease(780, 1100, x), 1.12)
    s.layer(A('hands'), 0.26, 1.12)
    s.layer(A('hand'), 0.52, 1.12)
    # the grey figure and the small child at the left are not in it: the road goes on there
    gone = np.zeros((s.h, s.w), np.float32)
    gone[(X < 300)] = 1; gone[(X < 495) & (Y > 215) & (Y < 345)] = 1
    s.drop(gone)
    s.ground(stretch=(2.6, .35), gain=1.55, sat=.8, patches=[((300, 20, 480, 1067), (120, 20), True, 40)])
    return s, dict(warm=(1.035, 1.0, .935), sat=1.0)

def girl(Scene, ease, k):
    s = Scene('girl', 'photos/girl.jpg', (0, 20, 1780, 1067), k, R=30, far=34)
    x, y = s.x, s.y
    A = s.alpha
    s.drop(A('far')); 
    X, Y = np.meshgrid(np.arange(s.w) / k, np.arange(s.h) / k)
    gone = np.zeros((s.h, s.w), np.float32); gone[X > 1300] = 1; s.drop(gone)
    s.layer(A('giver'), 0.55 + 0.45 * ease(520, 380, x), 1.15)
    s.layer(A('girl'), 0.0, 1.2)
    s.layer(A('gift'), 0.10 + 0.34 * ease(860, 640, x), 1.15)
    s.layer(A('hand'), 0.52, 1.15)
    s.ground(stretch=(1.6, .5), gain=1.85, sat=.7, patches=[((420, 20, 835, 640), (1290, 20), True, 60)])
    return s, dict(warm=(1.02, 1.0, .95), sat=1.05)

def food(Scene, ease, k):
    s = Scene('food', 'photos/food.jpg', (0, 60, 1840, 1033), k, R=30, far=30)
    x, y = s.x, s.y
    A = s.alpha
    for p in ('headL', 'headR', 'legs'): s.drop(A(p))
    X, Y = np.meshgrid(np.arange(s.w) / k, np.arange(s.h) / k)
    gone = np.zeros((s.h, s.w), np.float32)
    gone[(X > 1440)] = 1; gone[(X > 1120) & (Y > 160) & (Y < 680)] = 1; gone[(X > 1200) & (Y > 690)] = 1; gone[(X < 175) & (Y > 300) & (Y < 560)] = 1; gone[(X > 400) & (X < 560) & (Y > 990)] = 1
    s.drop(gone)
    s.layer(A('pots'), 0.74 - .22 * ease(560, 860, y), 1.15)
    ladle = A('ladle') * np.float32(ease(552, 526, Y))
    s.layer(ladle, 0.75 * ease(530, 400, y), 1.15, under=40, grow=2, hides=ladle * (Y < 529))
    s.layer(np.maximum(A('right'), A('left')), 0.92, 1.18)
    # the leaf lies on the cloth, and both go out of focus away from it
    away = np.hypot((x - 470) / 1.1, (y - 715) / .85)
    away = np.maximum(ease(250, 620, away), .5 * ease(290, 180, x) * ease(330, 450, y))
    away = np.maximum(away, .8 * ease(330, 170, x) * ease(620, 480, y))
    s.ground(stretch=(1, 1), gain=(1.12 + .5 * ease(780, 1250, x))[..., None], depth=-1.0 * away, grow=2,
             patches=[((560, 640, 704, 850), (704, 640), True, 8), ((470, 470, 588, 640), (587, 470), True, 8)])
    return s, dict(warm=(1.015, 1.0, .965), sat=1.02)

def pour(Scene, ease, k):
    s = Scene('pour', 'photos/pour.jpg', (-620, 60, 3080, 1707), k, R=46, far=60)
    x, y = s.x, s.y
    A = s.alpha
    along = ease(1300, 900, x)
    s.layer(A('guru'), 1 - 0.58 * ease(1080, 1370, x) * ease(860, 980, y), 1.7)
    s.layer(A('kalash'), -0.22, 1.6)
    s.layer(A('palm'), 0.05, 1.6)
    s.layer(A('naga'), 0.0, 1.6)
    s.layer(A('bowl'), 0.14, 1.6)
    s.layer(A('hand'), 0.14 + 0.28 * ease(1560, 1380, x), 1.6)
    X, Y = np.meshgrid(np.arange(s.w) / k, np.arange(s.h) / k)
    # the milk itself, as it falls: too fine to be cut out, it comes with the dark round it
    flows = np.float32(ease(1, .6, np.maximum(np.abs(X - 1850) / 215, np.abs(Y - 1350) / 130)))
    s.layer(flows, 0.06, 1.6, colour=np.float32(light(s.im)), under=0, grow=0, hides=flows * 0, over=False)
    gone = np.zeros((s.h, s.w), np.float32); gone[(X > 150) & (X < 420) & (Y > 1080) & (Y < 1420)] = 1; gone[(X < 230) & (Y < 420)] = 1; gone[(X > 2330)] = 1; s.drop(gone)
    s.ground(stretch=(1.3, .7), gain=1.75, sat=.9)
    return s, dict(warm=(1.0, 1.0, 1.0), sat=1.0)

def tilak(Scene, ease, k):
    s = Scene('tilak', 'photos/tilak.jpg', (0, 300, 1707, 1760), k, R=30, far=50)
    x, y = s.x, s.y
    A = s.alpha
    s.layer(A('man'), 0.0, 1.3, under=0)
    K = 1707 / 1200
    along = ((x / K - 672) * 178 + (y / K - 850) * 200) / (178 ** 2 + 200 ** 2)
    s.layer(np.clip((A('woman') - .3) / .7, 0, 1), 0.30 + 0.70 * ease(-.1, 1, along), 1.3)
    s.layer(A('near'), 1.6, 1.3)
    s.ground(stretch=(1, 1), gain=(2.3 + 1.9 * ease(560, 1000, x) * ease(1500, 1000, y))[..., None], sat=.6)
    return s, dict(warm=(1.03, 1.0, .94), sat=.97, knee=.6)
SCENES = dict(boy=boy, girl=girl, food=food, pour=pour, tilak=tilak)
