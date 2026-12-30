# House & Hammer

![make.fun](https://make.fun/badge/best-curling-game-20261228-2125.svg) ![rank](https://make.fun/badge/best-curling-game-20261228-2125/Xx-handsome/makefun-curling-v2/rank.svg) ![reward](https://make.fun/badge/best-curling-game-20261228-2125/Xx-handsome/makefun-curling-v2/reward.svg)

[Make the best curling game on make.fun](https://make.fun/bounty/best-curling-game-20261228-2125)

A single-player curling match on a horizontal ice sheet. Teal plays against Amber over four ends of six stones each. You throw first as Teal. Amber has the opening hammer and throws last.

Open **game/index.html** directly in desktop Chrome, or run `node serve.ts` and visit `http://127.0.0.1:8080/`. The game runs offline. Use Node 22.18+ for the TypeScript utilities.

## Quick start

Choose **PLAY**, then **THROW** to send the suggested Draw straight away. On a touch screen, use landscape orientation. Drag on the ice and release to throw a custom line. Tap **SWEEP** during the slide to toggle sweeping.

## Single match and tournament

On the menu, click a level or press 1 for Club (default), 2 for League or 3 for Championship. Club plays a direct line with wider misses. League checks both curls and nearby alternatives. Championship searches more angles with tighter aim and weight control. Expect take-outs when you hold shot stone and guards when Amber leads late.

Choose **TOURNAMENT** or press **T** on the menu to start a three-match ladder. Beat Club, League and Championship in order to win a trophy. A draw or loss ends the run. Continue from the results screen after each win. The menu tracks match wins across both modes, your highest single-match score and tournament trophies. Records stay in this browser's local storage when available. An unfinished ladder lasts only for the current session.

## Throwing

- Click PLAY or press Enter to start. Click or press Enter to advance after scoring and return to the menu after the match.
- While aiming, click a shot call or press **1 Draw** (65%, button), **2 Guard** (46%, in front of the house) or **3 Take-out** (99%, nearest opposing stone to the button). Release Space to throw the suggested line without moving the pointer. The call stays visible as you fine-tune.
- Move the mouse over the far half of the ice to aim, or drag anywhere on the sheet. Up and down arrows fine-tune the line. The dotted line predicts unswept travel before contact.
- Only while aiming, scroll or use W and S for weight. Click the meter to set it directly. Around 65% reaches the button. Try more for take-outs and less for guards.
- Use A or D or the arrow buttons for upward or downward curl. Release a click on the sheet or release Space to throw.
- Only during your slide, press and hold S or press and hold the mouse to sweep. Release S after setting weight and press it again to sweep. Sweeping carries the stone farther and reduces curl until contact.
- M toggles audio. P, H or Escape opens or closes help. Press R while paused to restart the current match or Q to return to the menu.

A delivered stone must clear the far red hog line or hit another stone. Stones leaving play are removed. Only the team closest to the button scores, one point per stone touching the house closer than the opponent's best. The other team gets the next hammer. A blank retains the hammer. Equal final totals are a draw.

## Entry

Append `?shot=1` through `?shot=4` to index.html for frozen hero menu, suggested Draw, close sweeping and scoring views. The included JPEGs were captured in Chromium from the upgraded scenes. **Recapture in Chrome before submission** to meet the kit's browser requirement. Run `node capture.ts` with Chrome installed (set CHROME to its executable if needed). This utility uses a temporary Chrome profile and a local debugging connection.

Run `node test.cjs` for the simulation checks. Run `MAKEFUN_OUTPUT_DIR=/tmp/hammer-output node main.ts` to package the entry. Each build replaces the destination game/ and screenshots/ directories, so use a dedicated output directory. Without the variable the destination is /output. Only game/, screenshots/ and dossier.json are delivered.
