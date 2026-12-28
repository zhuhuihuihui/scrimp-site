/* Scrimp web meal cost calculator: pure math. Money in the currency's main unit, rounded to cents only for display. */
(function (root) {
  'use strict';
  // Decimal comma locales (de, es, fr) set M.comma = true: "2,49" = 2.49, "1.000" = 1000, "2.49" still 2.49.
  function num(v) {
    if (typeof v === 'number') return isFinite(v) && v > 0 ? v : 0;
    var t = String(v == null ? '' : v);
    if (M.comma) {
      t = t.replace(/[^0-9.,\-]/g, '');
      if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.');
      else if (/\.\d{3}(?!\d)/.test(t)) t = t.replace(/\./g, '');
    }
    var n = parseFloat(t.replace(/[^0-9.\-]/g, '')); return isFinite(n) && n > 0 ? n : 0;
  }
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
  // Currencies shown without decimals, and those written after the amount.
  var ZERO = { '円': 1, '원': 1, 'NT$': 1 }, AFTER = { '円': 1, '원': 1 };
  function money(v, sym) {
    sym = sym == null ? '$' : sym;
    var f = M.fmt || {}, d = ZERO[sym] ? 0 : 2, neg = v < -0.0049 && (d === 2 || Math.abs(v).toFixed(d) !== '0');
    var parts = Math.abs(v).toFixed(d).split('.');
    var s = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, f.group || ',') + (parts[1] ? (f.point || '.') + parts[1] : '');
    if (f.after || AFTER[sym]) return (neg ? '−' : '') + s + (sym && f.after ? '\u00a0' : '') + sym;
    return (neg ? '−' : '') + sym + s;
  }
  var M = { comma: false, fmt: null, num: num, lineCost: lineCost, lineShop: lineShop, mealCost: mealCost, mealShop: mealShop, perServing: perServing, week: week, money: money };
  // UI strings for the calculator page, keyed by <html lang>. {0} {1} are filled in by the page. English is the fallback.
  M.L10N = {
    en: { cur: '$', budget: '60', comma: false, fmt: null,
      meal: 'Meal', mealN: 'Meal {0}', mealPh: 'e.g. Bean tacos', servings: 'Servings', times: 'Times / week',
      ing: 'Ingredient', ingPh: 'e.g. Black beans, can', price: 'Price', pricePh: '0.99', pkg: 'Package size', pkgPh: 'blank = per unit',
      use: 'Amount used', rmIng: 'Remove ingredient {0}', addIng: 'Add ingredient', rmMeal: 'Remove meal', rmMealQ: 'Remove this meal?',
      lineCost: 'Cost in this meal {0}', lineBuy: ' · buy {0} × package = {1}', mealTot: 'Meal {0}', perSv: ' · {0} per serving', shop: ' · shopping {0}',
      noBudget: 'Enter a budget to see what is left.', left: '{0} left of {1}', over: '{0} over a {1} budget',
      svPlanned: '{0} servings planned · {1} per serving on average', exQ: 'Replace your meals with the example?', clearQ: 'Clear every meal and the budget?',
      ex: [['Black bean tacos', '4', '1', [['Corn tortillas (30)', '2.49', '30', '12'], ['Black beans, 15 oz can', '0.99', '', '2'], ['Onion', '0.89', '', '1'], ['Shredded cheese, 8 oz', '2.79', '8', '4'], ['Salsa, 16 oz', '2.29', '16', '6']]],
        ['Egg fried rice', '4', '2', [['Long-grain rice, 32 oz', '2.79', '32', '12'], ['Eggs (12)', '3.29', '12', '4'], ['Frozen peas, 12 oz', '1.49', '12', '6'], ['Soy sauce, 15 oz', '2.49', '15', '1']]]] },
    de: { cur: '€', budget: '50', comma: true, fmt: { group: '.', point: ',', after: true },
      meal: 'Gericht', mealN: 'Gericht {0}', mealPh: 'z. B. Linsensuppe', servings: 'Portionen', times: 'Mal pro Woche',
      ing: 'Zutat', ingPh: 'z. B. Rote Linsen, 500 g', price: 'Preis', pricePh: '0,99', pkg: 'Packungsgröße', pkgPh: 'leer = pro Stück',
      use: 'Verbrauchte Menge', rmIng: 'Zutat {0} entfernen', addIng: 'Zutat hinzufügen', rmMeal: 'Gericht entfernen', rmMealQ: 'Dieses Gericht entfernen?',
      lineCost: 'Kosten im Gericht {0}', lineBuy: ' · {0} × Packung kaufen = {1}', mealTot: 'Gericht {0}', perSv: ' · {0} pro Portion', shop: ' · Einkauf {0}',
      noBudget: 'Budget eingeben, um den Rest zu sehen.', left: '{0} übrig von {1}', over: '{0} über dem Budget von {1}',
      svPlanned: '{0} Portionen geplant · im Schnitt {1} pro Portion', exQ: 'Deine Gerichte durch das Beispiel ersetzen?', clearQ: 'Alle Gerichte und das Budget löschen?',
      ex: [['Linsensuppe mit Kartoffeln', '4', '1', [['Tellerlinsen, 500 g', '1,49', '500', '250'], ['Kartoffeln, 2 kg', '2,49', '2000', '500'], ['Möhren, 1 kg', '0,99', '1000', '300'], ['Zwiebeln, 1 kg', '1,29', '1000', '150'], ['Gemüsebrühe, 10 Würfel', '0,95', '10', '2']]],
        ['Spaghetti mit Tomatensoße', '4', '2', [['Spaghetti, 500 g', '0,99', '500', '500'], ['Passierte Tomaten, 500 g', '0,69', '500', '500'], ['Zwiebeln, 1 kg', '1,29', '1000', '100'], ['Hartkäse gerieben, 100 g', '1,39', '100', '40']]]] },
    es: { cur: '€', budget: '50', comma: true, fmt: { group: '.', point: ',', after: true },
      meal: 'Plato', mealN: 'Plato {0}', mealPh: 'p. ej. Lentejas estofadas', servings: 'Raciones', times: 'Veces / semana',
      ing: 'Ingrediente', ingPh: 'p. ej. Lentejas, 1 kg', price: 'Precio', pricePh: '0,99', pkg: 'Tamaño del paquete', pkgPh: 'vacío = por unidad',
      use: 'Cantidad usada', rmIng: 'Quitar ingrediente {0}', addIng: 'Añadir ingrediente', rmMeal: 'Quitar plato', rmMealQ: '¿Quitar este plato?',
      lineCost: 'Coste en este plato {0}', lineBuy: ' · comprar {0} × paquete = {1}', mealTot: 'Plato {0}', perSv: ' · {0} por ración', shop: ' · compra {0}',
      noBudget: 'Introduce un presupuesto para ver lo que queda.', left: 'Quedan {0} de {1}', over: '{0} por encima de un presupuesto de {1}',
      svPlanned: '{0} raciones previstas · {1} por ración de media', exQ: '¿Sustituir tus platos por el ejemplo?', clearQ: '¿Borrar todos los platos y el presupuesto?',
      ex: [['Lentejas estofadas', '4', '1', [['Lentejas pardinas, 1 kg', '1,99', '1000', '300'], ['Patatas, 3 kg', '3,49', '3000', '400'], ['Zanahorias, 1 kg', '0,99', '1000', '200'], ['Cebollas, 1 kg', '1,19', '1000', '150'], ['Chorizo, 200 g', '1,89', '200', '100']]],
        ['Tortilla de patatas', '4', '2', [['Huevos (12)', '2,59', '12', '6'], ['Patatas, 3 kg', '3,49', '3000', '700'], ['Cebollas, 1 kg', '1,19', '1000', '200'], ['Aceite de oliva, 1 l', '7,95', '1000', '100']]]] },
    fr: { cur: '€', budget: '50', comma: true, fmt: { group: '\u202f', point: ',', after: true },
      meal: 'Plat', mealN: 'Plat {0}', mealPh: 'ex. Lentilles aux carottes', servings: 'Portions', times: 'Fois / semaine',
      ing: 'Ingrédient', ingPh: 'ex. Lentilles vertes, 500 g', price: 'Prix', pricePh: '0,99', pkg: 'Taille du paquet', pkgPh: 'vide = à l’unité',
      use: 'Quantité utilisée', rmIng: 'Retirer l’ingrédient {0}', addIng: 'Ajouter un ingrédient', rmMeal: 'Retirer le plat', rmMealQ: 'Retirer ce plat ?',
      lineCost: 'Coût dans ce plat {0}', lineBuy: ' · acheter {0} × paquet = {1}', mealTot: 'Plat {0}', perSv: ' · {0} par portion', shop: ' · courses {0}',
      noBudget: 'Saisissez un budget pour voir ce qu’il reste.', left: '{0} restants sur {1}', over: '{0} de plus qu’un budget de {1}',
      svPlanned: '{0} portions prévues · {1} par portion en moyenne', exQ: 'Remplacer vos plats par l’exemple ?', clearQ: 'Effacer tous les plats et le budget ?',
      ex: [['Lentilles aux carottes', '4', '1', [['Lentilles vertes, 500 g', '1,79', '500', '300'], ['Carottes, 1 kg', '1,19', '1000', '400'], ['Oignons, 1 kg', '1,49', '1000', '150'], ['Lardons, 200 g', '2,09', '200', '100']]],
        ['Pâtes à la sauce tomate', '4', '2', [['Pâtes, 500 g', '0,89', '500', '500'], ['Coulis de tomate, 500 g', '0,99', '500', '500'], ['Oignons, 1 kg', '1,49', '1000', '100'], ['Emmental râpé, 200 g', '1,99', '200', '60']]]] },
    ja: { cur: '円', budget: '7000', comma: false, fmt: null,
      meal: '料理', mealN: '料理 {0}', mealPh: '例：卵チャーハン', servings: '人数分', times: '週の回数',
      ing: '材料', ingPh: '例：卵 10個入り', price: '価格', pricePh: '250', pkg: '内容量', pkgPh: '空欄 = 1個あたり',
      use: '使う量', rmIng: '材料 {0} を削除', addIng: '材料を追加', rmMeal: '料理を削除', rmMealQ: 'この料理を削除しますか？',
      lineCost: 'この料理での費用 {0}', lineBuy: ' · {0} パック購入 = {1}', mealTot: '料理 {0}', perSv: ' · 1人分 {0}', shop: ' · 買い物 {0}',
      noBudget: '予算を入れると残りがわかります。', left: '{1} のうち残り {0}', over: '予算 {1} を {0} オーバー',
      svPlanned: '{0} 人分を予定 · 1人分平均 {1}', exQ: '今の料理を例に置き換えますか？', clearQ: 'すべての料理と予算を消去しますか？',
      ex: [['卵チャーハン', '4', '2', [['米 5kg', '2500', '5000', '450'], ['卵 10個入り', '250', '10', '4'], ['長ねぎ 1本', '100', '', '1'], ['醤油 1L', '300', '1000', '15']]],
        ['豚汁', '4', '1', [['豚こま肉 200g', '350', '200', '150'], ['大根 1本', '200', '', '0.5'], ['にんじん 3本', '180', '3', '1'], ['味噌 750g', '400', '750', '60']]]] },
    ko: { cur: '원', budget: '70000', comma: false, fmt: null,
      meal: '메뉴', mealN: '메뉴 {0}', mealPh: '예: 김치볶음밥', servings: '인분', times: '주당 횟수',
      ing: '재료', ingPh: '예: 달걀 30구', price: '가격', pricePh: '3000', pkg: '포장 용량', pkgPh: '비우면 = 개당',
      use: '사용량', rmIng: '재료 {0} 삭제', addIng: '재료 추가', rmMeal: '메뉴 삭제', rmMealQ: '이 메뉴를 삭제할까요?',
      lineCost: '이 메뉴에서 비용 {0}', lineBuy: ' · {0}개 구매 = {1}', mealTot: '메뉴 {0}', perSv: ' · 1인분 {0}', shop: ' · 장보기 {0}',
      noBudget: '예산을 입력하면 남은 금액이 보입니다.', left: '{1} 중 {0} 남음', over: '예산 {1}에서 {0} 초과',
      svPlanned: '{0}인분 계획 · 1인분 평균 {1}', exQ: '지금 메뉴를 예시로 바꿀까요?', clearQ: '모든 메뉴와 예산을 지울까요?',
      ex: [['김치볶음밥', '4', '2', [['쌀 10kg', '30000', '10000', '600'], ['김치 1kg', '9000', '1000', '300'], ['달걀 30구', '7000', '30', '4'], ['스팸 200g', '4000', '200', '100']]],
        ['된장찌개', '4', '1', [['두부 300g', '1500', '300', '300'], ['애호박 1개', '1500', '', '1'], ['감자 1kg', '4000', '1000', '200'], ['된장 1kg', '6000', '1000', '60']]]] },
    'zh-Hans': { cur: '¥', budget: '300', comma: false, fmt: null,
      meal: '菜', mealN: '第 {0} 道菜', mealPh: '例如：番茄炒蛋', servings: '份数', times: '每周次数',
      ing: '食材', ingPh: '例如：鸡蛋 30 枚', price: '价格', pricePh: '15', pkg: '包装规格', pkgPh: '留空 = 按个计价',
      use: '用量', rmIng: '删除食材 {0}', addIng: '添加食材', rmMeal: '删除这道菜', rmMealQ: '删除这道菜？',
      lineCost: '这道菜里的成本 {0}', lineBuy: ' · 需买 {0} 份 = {1}', mealTot: '整道菜 {0}', perSv: ' · 每份 {0}', shop: ' · 买菜 {0}',
      noBudget: '输入预算即可看到还剩多少。', left: '{1} 预算还剩 {0}', over: '超出 {1} 预算 {0}',
      svPlanned: '共计划 {0} 份 · 平均每份 {1}', exQ: '用示例替换你的菜？', clearQ: '清空所有菜和预算？',
      ex: [['番茄炒蛋', '3', '2', [['鸡蛋 30 枚', '25', '30', '4'], ['番茄 500 克', '4', '500', '400'], ['葱 1 把', '2', '', '1'], ['食用油 5 升', '60', '5000', '20']]],
        ['蛋炒饭', '3', '1', [['大米 5 公斤', '30', '5000', '400'], ['鸡蛋 30 枚', '25', '30', '3'], ['冷冻豌豆 500 克', '8', '500', '100'], ['生抽 500 毫升', '8', '500', '15']]]] },
    'zh-Hant': { cur: 'NT$', budget: '1500', comma: false, fmt: null,
      meal: '菜', mealN: '第 {0} 道菜', mealPh: '例如：番茄炒蛋', servings: '份數', times: '每週次數',
      ing: '食材', ingPh: '例如：雞蛋 10 顆', price: '價格', pricePh: '70', pkg: '包裝規格', pkgPh: '留空 = 按個計價',
      use: '用量', rmIng: '刪除食材 {0}', addIng: '新增食材', rmMeal: '刪除這道菜', rmMealQ: '刪除這道菜？',
      lineCost: '這道菜裡的成本 {0}', lineBuy: ' · 需買 {0} 份 = {1}', mealTot: '整道菜 {0}', perSv: ' · 每份 {0}', shop: ' · 買菜 {0}',
      noBudget: '輸入預算就能看到還剩多少。', left: '{1} 預算還剩 {0}', over: '超出 {1} 預算 {0}',
      svPlanned: '共規劃 {0} 份 · 平均每份 {1}', exQ: '用範例取代你的菜？', clearQ: '清除所有菜和預算？',
      ex: [['番茄炒蛋', '3', '2', [['雞蛋 10 顆', '70', '10', '4'], ['牛番茄 600 克', '60', '600', '400'], ['青蔥 1 把', '30', '', '1'], ['沙拉油 2.6 公升', '200', '2600', '20']]],
        ['蛋炒飯', '3', '1', [['白米 3 公斤', '250', '3000', '400'], ['雞蛋 10 顆', '70', '10', '3'], ['冷凍三色豆 500 克', '60', '500', '100'], ['醬油 1 公升', '120', '1000', '15']]]] }
  };
  M.strings = function (lang) {
    var S = M.L10N[lang] || M.L10N[String(lang || '').split('-')[0]] || M.L10N.en;
    M.comma = S.comma; M.fmt = S.fmt; return S;
  };
  M.t = function (s) { var a = arguments; return String(s).replace(/\{(\d)\}/g, function (_, i) { return a[+i + 1]; }); };
  if (typeof module !== 'undefined' && module.exports) module.exports = M; else root.MealCost = M;
})(typeof window !== 'undefined' ? window : this);
