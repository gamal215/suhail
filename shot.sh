#!/bin/bash
OUT="$1"; Q="$2"
cd /tmp/suhail
python3 -m http.server 8099 --directory /tmp/suhail >/tmp/srv.log 2>&1 &
SRV=$!
sleep 1.2
google-chrome --headless=new --no-sandbox --disable-gpu --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader \
  --hide-scrollbars --window-size=430,932 --virtual-time-budget=9000 \
  --screenshot="$OUT" "http://127.0.0.1:8099/index.html?$Q" >/tmp/chrome.log 2>&1
E=$?
kill $SRV 2>/dev/null
echo "chrome=$E size=$(stat -c%s "$OUT" 2>/dev/null)"
