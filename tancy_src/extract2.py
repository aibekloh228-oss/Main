import cv2, json, sys, numpy as np, mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision
src, out, vstart = sys.argv[1], sys.argv[2], float(sys.argv[3])
def mk(n): return vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=mpt.BaseOptions(model_asset_path='pose_heavy.task'), running_mode=vision.RunningMode.VIDEO, num_poses=n, min_pose_detection_confidence=0.35, min_tracking_confidence=0.35))
# pass 1: all candidates
det = mk(6); cap = cv2.VideoCapture(src); C = []; TS = []; i = 0
while True:
    ok, img = cap.read()
    if not ok: break
    ts = cap.get(cv2.CAP_PROP_POS_MSEC); TS.append(ts)
    r = det.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(img, cv2.COLOR_BGR2RGB)), int(ts) + i)
    cands = []
    for p in r.pose_landmarks:
        xs = [a.x for a in p]; ys = [a.y for a in p]
        hx = (p[23].x + p[24].x) / 2; top = min(ys); bot = max(ys)
        vis = float(np.mean([p[j].visibility for j in (11, 12, 23, 24)]))
        if vis > 0.4: cands.append((hx, (top + bot) / 2, bot - top, min(xs), max(xs)))
    C.append(cands); i += 1
n = len(C); H, W = img.shape[:2] if 'img' in dir() and img is not None else (1024, 576)
cap = cv2.VideoCapture(src); ok, im0 = cap.read(); H, W = im0.shape[:2]
# track: gating on hip x; reacquire after gaps choosing biggest & most central
track = [None] * n; cur = None; miss = 99
for k in range(n):
    cs = C[k]
    if not cs: miss += 1; continue
    if cur is not None and miss < 8:
        best = min(cs, key=lambda c: abs(c[0] - cur[0]) + abs(c[2] - cur[2]) * 0.5)
        if abs(best[0] - cur[0]) < 0.07 + 0.01 * miss: cur = best; miss = 0; track[k] = cur; continue
        miss += 1; continue
    cur = max(cs, key=lambda c: c[2] - abs(c[0] - 0.5) * 0.6); miss = 0; track[k] = cur
# pass 2: crop around tracked dancer, single-pose detection
one = mk(1); cap = cv2.VideoCapture(src); frames = []; last = None
for k in range(n):
    ok, img = cap.read()
    if not ok: break
    tr = track[k] if track[k] else last
    rec = {'t': round(TS[k] / 1000 + vstart, 4), 'w': None}
    if tr:
        last = tr; cx = tr[0] * W; cy = tr[1] * H; hh = max(tr[2] * H * 1.35, 200)
        ww = max((tr[4] - tr[3]) * W * 1.6, hh * 0.62)
        x0 = int(max(0, cx - ww / 2)); x1 = int(min(W, cx + ww / 2)); y0 = int(max(0, cy - hh / 2)); y1 = int(min(H, cy + hh / 2))
        crop = np.ascontiguousarray(cv2.cvtColor(img[y0:y1, x0:x1], cv2.COLOR_BGR2RGB))
        if crop.shape[0] > 40 and crop.shape[1] > 40:
            r = one.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=crop), int(TS[k]) + k)
            if r.pose_world_landmarks:
                w = r.pose_world_landmarks[0]; p = r.pose_landmarks[0]
                rec['w'] = [[round(a.x, 4), round(a.y, 4), round(a.z, 4)] for a in w]; rec['v'] = [round(a.visibility, 2) for a in p]
                rec['img'] = [[round((x0 + a.x * (x1 - x0)) / W, 4), round((y0 + a.y * (y1 - y0)) / H, 4)] for a in p]
    frames.append(rec)
json.dump({'fps': 'ts', 'frames': frames}, open(out, 'w'))
print(src, 'frames', n, 'tracked', sum(1 for t in track if t), 'posed', sum(1 for f in frames if f['w']))
