/* =================================================================
   Pixel-art SVG sprites. Everything is drawn on a grid of squares
   with shape-rendering="crispEdges" so it stays sharp & pixelated.
   ================================================================= */

const SPRITES = {

  /* ---- A big pixel heart. Pass a color. ---- */
  heart(color = "#ff4d6d", shade = "#d62b4e") {
    // 11x10 grid heart
    const P = [
      "00110011000",
      "01111011110",
      "11111111111",
      "11111111111",
      "11111111111",
      "01111111110",
      "00111111100",
      "00011111000",
      "00001110000",
      "00000100000",
    ];
    return pixelGrid(P, { "1": color }, 11, 10, { edge: shade });
  },

  /* ---- A broken / shattered heart ---- */
  brokenHeart(color = "#7a4a55", shade = "#5a343d") {
    const P = [
      "00110011000",
      "01112011110",
      "11112211111",
      "11111221111",
      "11122111111",
      "01111221110",
      "00111122100",
      "00011112000",
      "00001210000",
      "00000200000",
    ];
    return pixelGrid(P, { "1": color, "2": "transparent" }, 11, 10, { edge: shade });
  },

  /* ---- The BOY that looks like YOU. expr: normal|think|happy|sad ---- */
  npc(c, expr = "normal") {
    return SPRITES.boy(c, expr);
  },

  boy(c, expr = "normal") {
    // variable rows by expression
    let eyes = "0HSWSSSSWSH0";
    let mid  = "0HSSSSSSSSH0";
    let mouth= "0HSSMMMMSSH0";
    let chin = "00HSSSSSSH00";
    if (expr === "happy") {
      mouth = "0HSMMMMMMSH0";
      chin  = "00HSMMMMSH00";
    } else if (expr === "think") {
      eyes  = "0HSSWSSWSSH0";   // eyes shifted (looking aside)
      mouth = "0HSSSMMSSSH0";   // small neutral mouth
    } else if (expr === "sad") {
      mid   = "0HSSSSSSLSH0";   // a tear under the eye
      mouth = "0HSSSMMSSSH0";
      chin  = "00HSMSSMSH00";   // downturned corners
    }
    const P = [
      "000HHHHHH000",
      "00HHHHHHHH00",
      "0HHHHHHHHHH0",
      "0HHSSSSSSHH0",
      "0HSSSSSSSSH0",
      eyes,
      mid,
      mouth,
      chin,
      "000SSSSSS000",
      "00TTTTTTTT00",
      "0TTTTTTTTTT0",
      "0TTTTTTTTTT0",
    ];
    return pixelGrid(
      P,
      { H: c.hair, S: c.skin, W: "#1a1a1a", M: "#a23a4a", L: "#6cc3ff", T: c.shirt },
      12, 13,
      { shades: { H: c.hairShade, S: c.skinShade, T: c.shirtShade } }
    );
  },

  /* ---- The GIRL (Maariyah). expr: normal|happy|talk ---- */
  girl(c, expr = "normal") {
    let eyes  = "HHSWSSSSWSHH";
    let mouth = "0HSSSPPSSSH0";
    if (expr === "happy") mouth = "0HSSPPPPSSH0";
    if (expr === "talk")  mouth = "0HSSSPPSSSH0";
    const P = [
      "00HHHHHHHH00",
      "0HHHHHHHHHH0",
      "HHHHHHHHHHHH",
      "HHHSSSSSSHHH",
      "HHSSSSSSSSHH",
      eyes,
      "HHSSSSSSSSHH",
      mouth,
      "0HHSSSSSSHH0",
      "0HHHSSSSHHH0",   // long hair beside neck
      "0HHTTTTTTHH0",   // hair over shoulders
      "0HTTTTTTTTH0",
      "0HTTTTTTTTH0",
      "00TTTTTTTT00",
    ];
    return pixelGrid(
      P,
      { H: c.hair, S: c.skin, W: "#1a1a1a", P: "#d6557a", T: c.shirt },
      12, 14,
      { shades: { H: c.hairShade, S: c.skinShade, T: c.shirtShade } }
    );
  },

  /* ---- A pixel basket (level 3) ---- */
  basket(color = "#b06a3a", shade = "#8a4f29") {
    const P = [
      "10000001",
      "11000011",
      "11111111",
      "11111111",
      "11111111",
      "01111110",
    ];
    return pixelGrid(P, { "1": color }, 8, 6, { edge: shade });
  },

  /* ---- A pixel birthday cake (finale) ---- */
  cake() {
    const P = [
      "00000F00000",
      "00000F00000",
      "0000FFF0000",
      "00WWWWWWW00",  // frosting drips
      "0WWWWWWWWW0",
      "0PPPPPPPPP0",  // cake body
      "0PCCCCCCCP0",
      "0PPPPPPPPP0",
      "0PCCCCCCCP0",
      "0PPPPPPPPP0",
      "DDDDDDDDDDD",  // plate
    ];
    return pixelGrid(
      P,
      { F: "#ffd23f", W: "#fff0f5", P: "#c97b9b", C: "#a85c7e", D: "#cfcfcf" },
      11, 11,
      { shades: { P: "#b06a8a", W: "#f3d9e3" } }
    );
  },
};

/* =================================================================
   Helper: turns a grid of characters into an SVG made of <rect>s.
   '0' = transparent. Other chars map to colors.
   opts.edge  -> draws a darker outline color around the whole shape
   opts.shades-> { char: shadeColor } adds a shaded bottom-right pixel
   ================================================================= */
function pixelGrid(rows, colorMap, w, h, opts = {}) {
  const px = 10; // logical pixel size in the SVG viewBox
  let rects = "";
  for (let y = 0; y < rows.length; y++) {
    for (let x = 0; x < rows[y].length; x++) {
      const ch = rows[y][x];
      if (ch === "0") continue;
      let fill = colorMap[ch] || "#ffffff";
      rects += `<rect x="${x * px}" y="${y * px}" width="${px}" height="${px}" fill="${fill}"/>`;
    }
  }
  // simple outline pass: draw shade-colored pixel below/right of edges
  if (opts.edge) {
    for (let y = 0; y < rows.length; y++) {
      for (let x = 0; x < rows[y].length; x++) {
        if (rows[y][x] === "0") continue;
        const below = (rows[y + 1] && rows[y + 1][x]) || "0";
        if (below === "0") {
          rects += `<rect x="${x * px}" y="${(y + 1) * px}" width="${px}" height="${px / 2}" fill="${opts.edge}"/>`;
        }
      }
    }
  }
  return `<svg viewBox="0 0 ${w * px} ${h * px}" width="100%" height="100%"
            preserveAspectRatio="xMidYMid meet"
            shape-rendering="crispEdges"
            xmlns="http://www.w3.org/2000/svg">${rects}</svg>`;
}
