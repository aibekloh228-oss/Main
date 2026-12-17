import cv2, json, sys, numpy as np, mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision
src, out = sys.argv[1], sys.argv[2]
opts = vision.PoseLandmarkerOptions(base_options=mpt.BaseOptions(model_asset_path='pose_heavy.task'), running_mode=vision.RunningMode.VIDEO, num_poses=4, min_pose_detection_confidence=0.4, min_tracking_confidence=0.4)
lm = vision.PoseLandmarker.create_from_options(opts)
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS); frames = []; prev = None; i = 0
while True:
    ok, img = cap.read()
    if not ok: break
    rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    res = lm.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb), int(i * 1000 / fps))
    best = None
    for k, p in enumerate(res.pose_landmarks):
        hx = (p[23].x + p[24].x) / 2; hy = (p[23].y + p[24].y) / 2
        vis = np.mean([p[j].visibility for j in (11,12,23,24,25,26,27,28)])
        size = abs(p[11].y - p[27].y)
        score = vis*2 + size - (abs(hx-prev[0])*3 if prev else abs(hx-0.5)*1.5)
        if best is None or score > best[0]: best = (score, k, hx, hy, vis)
    if best:
        k = best[1]; prev = (best[2], best[3])
        w = res.pose_world_landmarks[k]; p = res.pose_landmarks[k]
        frames.append({'t': round(i / fps, 4), 'w': [[round(a.x,4), round(a.y,4), round(a.z,4)] for a in w], 'v': [round(a.visibility,2) for a in p], 'img': [[round(a.x,4), round(a.y,4)] for a in p]})
    else: frames.append({'t': round(i / fps, 4), 'w': None})
    i += 1
json.dump({'fps': fps, 'frames': frames}, open(out, 'w'))
print(src, 'frames', i, 'detected', sum(1 for f in frames if f['w']))
