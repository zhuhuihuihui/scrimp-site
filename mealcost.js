/* Scrimp web meal cost calculator: pure math. Money in the currency's main unit, rounded to cents only for display. */
(function (root) {
  'use strict';
  function num(v) { var n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(/[^0-9.\-]/g, '')); return isFinite(n) && n > 0 ? n : 0; }
  // Cost of the amount used: price for a package of `pkg` units, `use` units used. No package size means
  // the price is per unit, so cost = price x use.
  function lineCost(l) {
    var price = num(l.price), pkg = num(l.pkg) || 1, use = num(l.use);
    return price * use / pkg;
  }
  // What you pay at the store: whole packages. Without a package size this equals lineCost.
  function lineShop(l) {
    var price = num(l.price), pkg = num(l.pkg), use = num(l.use);
    if (!pkg) return price * use;
    if (!use) return 0;
    return Math.ceil(use / pkg - 1e-9) * price;
  }
  function mealCost(m) { return (m.lines || []).reduce(function (a, l) { return a + lineCost(l); }, 0); }
  function mealShop(m) { return (m.lines || []).reduce(function (a, l) { return a + lineShop(l); }, 0); }
  function perServing(m) { var s = num(m.servings); return s ? mealCost(m) / s : 0; }
  // Week: each meal is cooked `times` times. Returns totals and how the budget compares.
  function week(meals, budget) {
    var total = 0, servings = 0;
    meals.forEach(function (m) { var t = num(m.times); total += mealCost(m) * t; servings += num(m.servings) * t; });
    var b = num(budget);
    return { total: total, servings: servings, perServing: servings ? total / servings : 0, budget: b, left: b ? b - total : null };
  }
  function money(v, sym) {
    sym = sym == null ? '$' : sym;
    var neg = v < -0.0049, s = Math.abs(v).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '−' : '') + sym + s;
  }
  var M = { num: num, lineCost: lineCost, lineShop: lineShop, mealCost: mealCost, mealShop: mealShop, perServing: perServing, week: week, money: money };
  if (typeof module !== 'undefined' && module.exports) module.exports = M; else root.MealCost = M;
})(typeof window !== 'undefined' ? window : this);
