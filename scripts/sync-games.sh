#!/bin/sh
# Copies the games that are FOR SALE (with README + tools: they go into the buyer's source ZIP) into games/.
#   pack 1 (htmlgamescode.com)         from ~/Desktop/web2app/games, plus PACK1B from games3, PACK1C from games4 and PACK1D from games5
#   pack 2 (htmltoapk.com/html-games/) from ~/Desktop/web2app/games2
#   pack 3 (htmltoapp.dev/html-games/) from ~/Desktop/web2app/games
# Only the folders listed here are copied: ~/Desktop/web2app/games also holds unsold templates.
# Keep the lists in sync with htmlgames-worker/src/games.js. Then commit + push main.
set -e
HERE="$(cd "$(dirname "$0")/.." && pwd)"
WEB="$HERE/.."
PACK1="galaxy_strike merge_fruits block_puzzle stack_tower word_connect quiz_trivia endless_runner snake_arena ball_sort knife_hit idle_tycoon"
PACK1B="sand_survivors turbo_rivals dash_street meadow_keeper sprint_pals doodle_bridge breezy_isle prism_hop"
PACK1C="bolt_jam lot_escape hex_stacks tile_trio pin_rescue crowd_rush sinkhole penalty_pro sudoku_daily color_number slice_rush"
PACK1D="five_letters flag_field jigsaw_daily logic_grid mahjong_bloom mini_crossword pocket_pool spot_difference super_over word_search_garden abc_trace number_garden shape_sorter phonics_words math_race memory_match clock_master money_shop world_explorer spelling_bee"
PACK2="putt_park moon_hopper mole_patrol pixel_peak flow_works rink_rally crate_escape pixel_logic hoop_swish ten_pin_town"
PACK3="brick_bloom bubble_reef gem_mine tile_fuse hook_reel sunset_pinball bug_barricade lane_rush bullseye_ridge spiral_drop"
mkdir -p "$HERE/games"
copy() {
  [ -f "$1/$2/index.html" ] || { echo "missing $1/$2" >&2; exit 1; }
  rsync -a --delete --exclude '.*' --exclude node_modules "$1/$2/" "$HERE/games/$2/"
}
for n in $PACK1; do copy "$WEB/games" "$n"; done
for n in $PACK1B; do copy "$WEB/games3" "$n"; done
for n in $PACK1C; do copy "$WEB/games4" "$n"; done
for n in $PACK1D; do copy "$WEB/games5" "$n"; done
for n in $PACK2; do copy "$WEB/games2" "$n"; done
for n in $PACK3; do copy "$WEB/games" "$n"; done
ls "$HERE/games"
