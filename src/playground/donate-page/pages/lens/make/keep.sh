#!/bin/bash
# out/*.png → ../steps/*.avif, in 10 bits (the soft parts would show steps in 8): the first and the last large, for they are sharp; those between smaller
for n in "$@"; do
  big=1.3; [ $n = tilak ] && big=1.15; [ $n = pour ] && big=1
  for i in 0 1 2 3 4 5 6 mid all; do
    case $i in 0|6) z=$big; q=19;; mid) z=.6; q=16;; all) z=.4; q=12;; *) z=.8; q=21;; esac
    [ $n = pour ] && case $i in 0|6) ;; mid) z=.45;; all) z=.3;; *) z=.6;; esac
    ffmpeg -v error -y -i out/$n-$i.png \
      -vf "scale=trunc(iw*$z/2)*2:trunc(ih*$z/2)*2:flags=lanczos:out_color_matrix=bt709:out_range=full,format=yuv420p10le" -frames:v 1 \
      -c:v libsvtav1 -preset 3 -crf $q -color_primaries bt709 -color_trc iec61966-2-1 -colorspace bt709 -color_range pc ../steps/$n-$i.avif
  done
done
