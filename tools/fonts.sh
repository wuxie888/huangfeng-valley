#!/bin/sh
# Build small locally hosted WOFF2 subsets from the OFL originals.
set -eu
FOLDER="${1:-/tmp/hfg-ref}"
mkdir -p public/fonts
( cat index.html src/*.js src/*.css src/view/*.js src/world/*.js | LC_ALL=C tr -d ' -~'; echo '天地玄黄宇宙洪荒日月盈昃辰宿列张太岳百药园百机堂百草亭迎宾楼万宝楼绿波洞青石岭黄枫谷坊市升仙令传功阁堪舆地火室入谷' ) > "$FOLDER/ink.txt"
python3 -m fontTools.subset "$FOLDER/ma.ttf" --text-file="$FOLDER/ink.txt" --flavor=woff2 --output-file=public/fonts/ma.woff2
python3 -m fontTools.varLib.instancer "$FOLDER/song.ttf" wght=500 --output "$FOLDER/song-med.ttf" 2>/dev/null
( cat index.html src/*.js src/*.css tools/plates.mjs; echo "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz·，。、；「」『』！？…·—/（）\\[]：+ − ↔↑↓　" ) > "$FOLDER/text.txt"
python3 -m fontTools.subset "$FOLDER/song-med.ttf" --text-file="$FOLDER/text.txt" --flavor=woff2 --output-file=public/fonts/song.woff2
