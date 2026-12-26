#!/bin/sh
# ORÁCULO 294: pruebas js pesadas (bases, caught, combos, fuzz, fuzz2, newfx, sim) con límite de 25 min cada una (≈30 min en total)
cd "$(dirname "$0")/../oracle293" && ONLY='^(bases|caught|combos|fuzz|fuzz2|newfx|sim)\.test' LIM=1500000 node alltests_oracle.js | tail -3
