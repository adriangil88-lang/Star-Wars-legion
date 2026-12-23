cd "$(dirname "$0")" && cat parts/head.js parts/bodyS.js parts/body10.js parts/helpers.js parts/cases.js $( [ -f parts/cases2.js ] && echo parts/cases2.js ) parts/tail.js > ${1:-tmp.js}
