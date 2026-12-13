/* Birthday Drone Show — Pure Normalized Formation Generators
 * All formations output normalized coordinates in [0..1] x [0..1] (centered around 0.5, 0.5).
 * No DOM dependency except optional offscreen canvas when rasterizing Unicode/Telugu text.
 */
(function (global) {
  'use strict';

  var NS = (global.DroneShow = global.DroneShow || {});
  var GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

  function generateGlobe(count, options) {
    var opts = options || {};
    var n = Math.max(1, Math.floor(count || 1000));
    var radius = typeof opts.radius === 'number' ? opts.radius : 0.3;
    var points = new Array(n);

    for (var i = 0; i < n; i++) {
      var y = n > 1 ? 1 - (i / (n - 1)) * 2 : 0; // +1 top to -1 bottom
      var rSlice = Math.sqrt(Math.max(0, 1 - y * y));
      var theta = GOLDEN_ANGLE * i;
      var sx = Math.cos(theta) * rSlice;
      var sy = -y; // screen y down
      var sz = Math.sin(theta) * rSlice;

      // Color gradient from cool cyan poles to warm gold equator
      var eq = 1 - Math.abs(y);
      var r = Math.round(110 + 145 * eq);
      var g = Math.round(170 + 50 * eq);
      var b = Math.round(255 - 85 * eq);

      points[i] = {
        x: 0.5 + sx * radius,
        y: 0.5 + sy * radius,
        gx: sx,
        gy: sy,
        gz: sz,
        r: r,
        g: g,
        b: b,
        alpha: 0.35 + 0.65 * ((sz + 1) * 0.5),
        size: 1.0,
        role: 'globe'
      };
    }

    return {
      type: 'globe',
      points: points,
      warnings: []
    };
  }

  function generateHeart(count, options) {
    var opts = options || {};
    var n = Math.max(1, Math.floor(count || 800));
    var scale = typeof opts.scale === 'number' ? opts.scale : 0.0175;
    var cx = typeof opts.cx === 'number' ? opts.cx : 0.5;
    var cy = typeof opts.cy === 'number' ? opts.cy : 0.48;
    var points = new Array(n);

    for (var i = 0; i < n; i++) {
      // Layer 72% on outline, 28% softly inside for depth
      var isInner = i % 10 >= 7;
      var layer = isInner ? 0.55 + 0.32 * ((i % 7) / 6) : 1.0;
      var t = (i / n) * Math.PI * 2;
      var hx = 16 * Math.pow(Math.sin(t), 3);
      var hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));

      points[i] = {
        x: cx + hx * scale * layer,
        y: cy + hy * scale * layer,
        r: isInner ? 255 : 255,
        g: isInner ? 120 : 88,
        b: isInner ? 170 : 138,
        alpha: isInner ? 0.72 : 1.0,
        size: isInner ? 0.9 : 1.08,
        role: 'heart'
      };
    }

    return {
      type: 'heart',
      points: points,
      warnings: []
    };
  }

  function generateInfinity(count, options) {
    var opts = options || {};
    var n = Math.max(1, Math.floor(count || 800));
    var rx = typeof opts.rx === 'number' ? opts.rx : 0.32;
    var ry = typeof opts.ry === 'number' ? opts.ry : 0.16;
    var cx = typeof opts.cx === 'number' ? opts.cx : 0.5;
    var cy = typeof opts.cy === 'number' ? opts.cy : 0.5;
    var points = new Array(n);

    for (var i = 0; i < n; i++) {
      // Lemniscate of Bernoulli with subtle ribbon thickness
      var t = (i / n) * Math.PI * 2;
      var denom = 1 + Math.sin(t) * Math.sin(t);
      var lx = Math.cos(t) / denom;
      var ly = (Math.sin(t) * Math.cos(t)) / denom;
      var strand = ((i % 3) - 1) * 0.012;
      var hueMix = 0.5 + 0.5 * Math.sin(t);

      points[i] = {
        x: cx + lx * rx,
        y: cy + ly * ry * 2.0 + strand,
        r: Math.round(130 + 125 * hueMix),
        g: Math.round(195 - 25 * hueMix),
        b: Math.round(255 - 45 * hueMix),
        alpha: i % 3 === 1 ? 1.0 : 0.78,
        size: i % 3 === 1 ? 1.08 : 0.88,
        role: 'infinity'
      };
    }

    return {
      type: 'infinity',
      points: points,
      warnings: []
    };
  }

  function generateStar(count, options) {
    var opts = options || {};
    var n = Math.max(1, Math.floor(count || 600));
    var spikes = opts.spikes || 5;
    var outerR = typeof opts.outerR === 'number' ? opts.outerR : 0.32;
    var innerR = typeof opts.innerR === 'number' ? opts.innerR : 0.13;
    var cx = typeof opts.cx === 'number' ? opts.cx : 0.5;
    var cy = typeof opts.cy === 'number' ? opts.cy : 0.5;
    var vertices = [];

    for (var v = 0; v < spikes * 2; v++) {
      var ang = -Math.PI * 0.5 + (v / (spikes * 2)) * Math.PI * 2;
      var rad = v % 2 === 0 ? outerR : innerR;
      vertices.push([cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad]);
    }

    var points = new Array(n);
    var segs = vertices.length;
    for (var i = 0; i < n; i++) {
      var u = (i / n) * segs;
      var idx = Math.floor(u) % segs;
      var frac = u - Math.floor(u);
      var a = vertices[idx];
      var b = vertices[(idx + 1) % segs];
      points[i] = {
        x: a[0] + (b[0] - a[0]) * frac,
        y: a[1] + (b[1] - a[1]) * frac,
        r: 255,
        g: 224,
        b: 140,
        alpha: 1.0,
        size: 1.05,
        role: 'star'
      };
    }

    return {
      type: 'star',
      points: points,
      warnings: []
    };
  }

  function generateCircle(count, options) {
    var opts = options || {};
    var n = Math.max(1, Math.floor(count || 500));
    var radius = typeof opts.radius === 'number' ? opts.radius : 0.28;
    var cx = typeof opts.cx === 'number' ? opts.cx : 0.5;
    var cy = typeof opts.cy === 'number' ? opts.cy : 0.5;
    var points = new Array(n);

    for (var i = 0; i < n; i++) {
      var ang = (i / n) * Math.PI * 2;
      var ring = i % 2 === 0 ? 1.0 : 0.84;
      points[i] = {
        x: cx + Math.cos(ang) * radius * ring,
        y: cy + Math.sin(ang) * radius * ring,
        r: 170,
        g: 215,
        b: 255,
        alpha: ring === 1.0 ? 1.0 : 0.72,
        size: ring === 1.0 ? 1.0 : 0.85,
        role: 'circle'
      };
    }

    return {
      type: 'circle',
      points: points,
      warnings: []
    };
  }

  function generateLaunchGrid(count) {
    var n = Math.max(1, Math.floor(count || 1000));
    var rows = 10;
    var cols = Math.max(1, Math.ceil(n / rows));
    var points = new Array(n);

    for (var i = 0; i < n; i++) {
      var row = i % rows;
      var col = Math.floor(i / rows);
      var x = 0.06 + (cols > 1 ? col / (cols - 1) : 0.5) * 0.88;
      var y = 0.91 + row * 0.006;
      points[i] = {
        x: x,
        y: y,
        r: 195,
        g: 215,
        b: 255,
        alpha: 0.48,
        size: 0.75,
        role: 'launch'
      };
    }

    return {
      type: 'launch',
      points: points,
      warnings: []
    };
  }

  function generateText(text, options) {
    var opts = options || {};
    var str = text != null ? String(text) : '';
    var result = NS.UnicodeSampler
      ? NS.UnicodeSampler.sampleUnicodeText(str, opts)
      : (NS.VectorGlyphs ? NS.VectorGlyphs.sampleVectorText(str, opts) : { points: [], warnings: ['No text sampler loaded.'] });
    return {
      type: 'text',
      text: str,
      points: result.points || [],
      warnings: result.warnings || [],
      unsupported: result.unsupported || [],
      mode: result.mode || 'vector',
      fontWarning: Boolean(result.fontWarning)
    };
  }

  function generateFinale(options) {
    var finalText = (NS.ContentPack && NS.ContentPack.FINALE_VECTOR_TEXT)
      ? NS.ContentPack.FINALE_VECTOR_TEXT
      : ((NS.Config && NS.Config.finalText) || 'MY LOVE');
    var opts = Object.assign({
      heightNorm: 0.24,
      maxWidthNorm: 0.86,
      stepUnits: 0.34,
      color: [255, 210, 155],
      centerY: 0.48
    }, options || {});
    var res = generateText(finalText, opts);
    res.type = 'finale';
    res.text = (NS.Config && NS.Config.finalText) || 'MY LOVE';
    return res;
  }

  NS.Formations = {
    generateGlobe: generateGlobe,
    generateHeart: generateHeart,
    generateInfinity: generateInfinity,
    generateStar: generateStar,
    generateCircle: generateCircle,
    generateLaunchGrid: generateLaunchGrid,
    generateText: generateText,
    generateFinale: generateFinale
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
