#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_NAME="$(basename "${PROJECT_DIR}")"
PUB_ROOT="${PUB_ROOT:-/home/user/labs/mlabpublications/fullstackweb/${PROJECT_NAME}}"
VIDEO_FPS="${VIDEO_FPS:-30}"
TARGET="${1:-all}"
APP_URL="${APP_URL:-http://127.0.0.1:4192}"
cd "$PROJECT_DIR"

source scripts/resource-guard.sh

echo "[*] Checking app health at ${APP_URL}/healthz..."
curl -fsS "${APP_URL}/healthz" >/dev/null

encode_clip() {
  local out_dir="$1"
  local frames_dir="$2"
  local out_name="$3"
  local w="$4"
  local h="$5"
  local crf="$6"
  echo "[*] Encoding ${out_name} (${w}x${h} locked ${VIDEO_FPS}fps CFR VP9 crf=${crf})..."
  docker run --rm \
    -u "$(id -u):$(id -g)" \
    --cpus="${CONTAINER_CPUS}" \
    --memory="${CONTAINER_MEM_MB}m" \
    --memory-swap="${CONTAINER_MEM_MB}m" \
    -v "${out_dir}":/out -w "/out/${frames_dir}" \
    --entrypoint ffmpeg \
    jrottenberg/ffmpeg:latest \
    -y -framerate "${VIDEO_FPS}" -i f-%05d.jpg \
    -vf "scale=${w}:${h}:flags=lanczos,format=yuv420p" \
    -r "${VIDEO_FPS}" \
    -c:v libvpx-vp9 -crf "${crf}" -b:v 0 -qmin 0 -qmax 32 -aq-mode 2 \
    -deadline good -cpu-used 4 -row-mt 1 -threads 4 -tile-columns 2 -g 120 \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
    -an "/out/${out_name}"

  rm -rf "${out_dir}/${frames_dir}"
}

write_index_html() {
  local dir="$1"
  local label="$2"
  cat > "${dir}/index.html" <<HTML
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${PROJECT_NAME} (${label})</title>
    <style>
      body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #061610; color: #f8f3e8; padding: 32px; }
      .wrap { max-width: 1180px; margin: 0 auto; }
      h1 { font-size: 24px; margin: 0 0 8px; letter-spacing: -0.02em; color: #dfc285; }
      p { margin: 0 0 20px; color: #c8d4cc; font-size: 14px; }
      video { max-width: 100%; border: 1px solid rgba(198,161,91,0.35); background: #061610; }
    </style>
  </head>
  <body>
    <div class="wrap">
      <h1>${PROJECT_NAME}.webm (${label})</h1>
      <p>Veral Fine Jewellery action-first hook, live carat pricing walkthrough, source code review, and QR outro in ${VIDEO_FPS}fps VP9 WebM.</p>
      <video src="${PROJECT_NAME}.webm" controls playsinline></video>
    </div>
  </body>
</html>
HTML
}

render_profile() {
  local profile="$1"
  local folder="$2"
  local w="$3"
  local h="$4"
  local crf="$5"
  local label="$6"

  local out_dir="${PUB_ROOT}/${folder}"
  echo "=================================================="
  echo "  Rendering ${profile}: ${w}x${h} -> ${out_dir}/"
  echo "=================================================="

  mkdir -p "${out_dir}/stills"
  rm -rf "${out_dir}/.frames-hook" "${out_dir}/.frames-web" "${out_dir}/.frames-source" "${out_dir}/.frames-outro"
  rm -f "${out_dir}/00-hook.webm" "${out_dir}/01-web-review.webm" "${out_dir}/02-source-review.webm" "${out_dir}/03-outro-qr.webm" "${out_dir}/.concat-list.txt" "${out_dir}/.web-hero.png"

  # 1. Web walkthrough first so .web-hero.png matches exact homepage frame
  docker run --rm \
    --network host --shm-size=1g \
    -u "$(id -u):$(id -g)" \
    --cpus="${CONTAINER_CPUS}" --memory="${CONTAINER_MEM_MB}m" --memory-swap="${CONTAINER_MEM_MB}m" \
    -e APP_URL="${APP_URL}" -e OUT_DIR=/out -e PROFILE="${profile}" -e VIEW_W="${w}" -e VIEW_H="${h}" -e VIDEO_FPS="${VIDEO_FPS}" -e HOME=/tmp \
    -v "${PROJECT_DIR}":/project -v "${out_dir}":/out -w /project \
    --entrypoint node simple-web-e2e:1.65.0 demo/record_web_clip.mjs
  encode_clip "${out_dir}" ".frames-web" "01-web-review.webm" "${w}" "${h}" "${crf}"

  # 2. Action-first hook (0.0s spinning ring + text -> 1.0s click carat -> 2.0s pull back to live homepage)
  docker run --rm \
    --shm-size=1g \
    -u "$(id -u):$(id -g)" \
    --cpus="${CONTAINER_CPUS}" --memory="${CONTAINER_MEM_MB}m" --memory-swap="${CONTAINER_MEM_MB}m" \
    -e OUT_DIR=/out -e VIEW_W="${w}" -e VIEW_H="${h}" -e VIDEO_FPS="${VIDEO_FPS}" -e HOME=/tmp \
    -v "${PROJECT_DIR}":/project -v "${out_dir}":/out -w /project \
    --entrypoint node simple-web-e2e:1.65.0 demo/record_hook_clip.mjs
  encode_clip "${out_dir}" ".frames-hook" "00-hook.webm" "${w}" "${h}" "${crf}"
  rm -f "${out_dir}/.web-hero.png"

  # 3. Source code review spotlight (src/core/carat.ts)
  docker run --rm \
    --shm-size=1g \
    -u "$(id -u):$(id -g)" \
    --cpus="${CONTAINER_CPUS}" --memory="${CONTAINER_MEM_MB}m" --memory-swap="${CONTAINER_MEM_MB}m" \
    -e OUT_DIR=/out -e PROFILE="${profile}" -e VIEW_W="${w}" -e VIEW_H="${h}" -e VIDEO_FPS="${VIDEO_FPS}" -e HOME=/tmp \
    -v "${PROJECT_DIR}":/project -v "${out_dir}":/out -w /project \
    --entrypoint node simple-web-e2e:1.65.0 demo/record_source_clip.mjs
  encode_clip "${out_dir}" ".frames-source" "02-source-review.webm" "${w}" "${h}" "${crf}"

  # 4. Crisp 0.68s gold-rimmed circular reveal transition (web -> source code)
  echo "[*] Generating circular reveal transition (01b-circular-reveal.webm)..."
  docker run --rm \
    -u "$(id -u):$(id -g)" \
    --cpus="${CONTAINER_CPUS}" --memory="${CONTAINER_MEM_MB}m" --memory-swap="${CONTAINER_MEM_MB}m" \
    -v "${out_dir}":/out -w /out \
    --entrypoint sh jrottenberg/ffmpeg:latest -c "
      ffmpeg -y -sseof -0.1 -i 01-web-review.webm -frames:v 1 .g-end.png && \
      ffmpeg -y -i 02-source-review.webm -frames:v 1 .g-start.png
    "
  docker run --rm \
    --shm-size=1g \
    -u "$(id -u):$(id -g)" \
    --cpus="${CONTAINER_CPUS}" --memory="${CONTAINER_MEM_MB}m" --memory-swap="${CONTAINER_MEM_MB}m" \
    -e OUT_DIR=/out -e VIEW_W="${w}" -e VIEW_H="${h}" -e VIDEO_FPS="${VIDEO_FPS}" -e HOME=/tmp \
    -v "${PROJECT_DIR}":/project -v "${out_dir}":/out -w /project \
    --entrypoint node simple-web-e2e:1.65.0 demo/record_circular_reveal.mjs
  encode_clip "${out_dir}" ".frames-reveal" "01b-circular-reveal.webm" "${w}" "${h}" "${crf}"
  rm -f "${out_dir}/.g-end.png" "${out_dir}/.g-start.png"

  # 5. QR closing card
  docker run --rm \
    --shm-size=1g \
    -u "$(id -u):$(id -g)" \
    --cpus="${CONTAINER_CPUS}" --memory="${CONTAINER_MEM_MB}m" --memory-swap="${CONTAINER_MEM_MB}m" \
    -e OUT_DIR=/out -e VIEW_W="${w}" -e VIEW_H="${h}" -e VIDEO_FPS="${VIDEO_FPS}" -e OUTRO_MS=1400 -e HOME=/tmp \
    -v "${PROJECT_DIR}":/project -v "${out_dir}":/out -w /project \
    --entrypoint node simple-web-e2e:1.65.0 demo/record_outro_qr.mjs
  encode_clip "${out_dir}" ".frames-outro" "03-outro-qr.webm" "${w}" "${h}" "${crf}"

  printf "file '00-hook.webm'\nfile '01-web-review.webm'\nfile '01b-circular-reveal.webm'\nfile '02-source-review.webm'\nfile '03-outro-qr.webm'\n" > "${out_dir}/.concat-list.txt"
  docker run --rm \
    -u "$(id -u):$(id -g)" \
    --cpus="${CONTAINER_CPUS}" \
    --memory="${CONTAINER_MEM_MB}m" \
    --memory-swap="${CONTAINER_MEM_MB}m" \
    -v "${out_dir}":/out -w /out \
    --entrypoint ffmpeg \
    jrottenberg/ffmpeg:latest \
    -y -f concat -safe 0 -i .concat-list.txt \
    -c copy "/out/${PROJECT_NAME}.webm"
  rm -f "${out_dir}/.concat-list.txt" "${out_dir}/00-hook.webm" "${out_dir}/01-web-review.webm" "${out_dir}/01b-circular-reveal.webm" "${out_dir}/02-source-review.webm" "${out_dir}/03-outro-qr.webm"

  write_index_html "${out_dir}" "${label}"

  echo "[*] Probe ${folder}/${PROJECT_NAME}.webm:"
  docker run --rm \
    -v "${out_dir}":/out \
    --entrypoint ffprobe \
    jrottenberg/ffmpeg:latest \
    -v error -select_streams v:0 \
    -show_entries stream=codec_name,width,height,r_frame_rate,avg_frame_rate \
    -show_entries format=size,duration \
    -of default=noprint_wrappers=1 \
    "/out/${PROJECT_NAME}.webm"
}

if [[ "$TARGET" == "landscape" || "$TARGET" == "all" ]]; then
  render_profile "landscape" "yt.devto" 1920 1080 26 "16:9 1080p ${VIDEO_FPS}fps"
fi

if [[ "$TARGET" == "portrait" || "$TARGET" == "all" ]]; then
  render_profile "portrait" "ig.tt" 1080 1440 24 "3:4 1080x1440 ${VIDEO_FPS}fps"
fi

echo "[OK] Done rendering target: ${TARGET}"
