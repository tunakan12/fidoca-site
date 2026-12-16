(() => {
  const form = document.querySelector('[data-calculator]');
  const result = document.querySelector('#result');
  const note = document.querySelector('#detail');
  const yen = n => Math.round(n).toLocaleString('ja-JP') + '円';
  const fuel = (km, efficiency, price) => km / efficiency * price;
  const calculators = {
    gas([km, efficiency, price]) {
      const cost = fuel(km, efficiency, price);
      return [yen(cost), '消費量は約' + (km / efficiency).toFixed(2) + ' L。1 kmあたり約' + (price / efficiency).toFixed(1) + '円です。'];
    },
    economy([start, end, liters]) {
      if (end <= start) return ['—', '今回の総走行距離は前回より大きい値にしてください。'];
      return [((end - start) / liters).toFixed(2) + ' km/L', '満タンから満タンまでの走行距離は' + Number((end - start).toFixed(1)).toLocaleString('ja-JP') + ' kmです。'];
    },
    split([km, efficiency, price, tolls, parking, people]) {
      const total = Math.round(fuel(km, efficiency, price)) + tolls + parking;
      const each = Math.floor(total / people);
      const rest = total % people;
      return [yen(each), '合計' + yen(total) + 'を' + people + '人で分けます。' + (rest ? rest + '人は' + yen(each + 1) + '、残りの人は' + yen(each) + 'です。' : '全員同じ金額です。')];
    },
    annual([km, efficiency, price, parking, insurance, tax, service]) {
      const total = fuel(km, efficiency, price) + parking * 12 + insurance + tax + service;
      return [yen(total), '月平均は約' + yen(total / 12) + '。年間のガソリン代は約' + yen(fuel(km, efficiency, price)) + 'です。'];
    },
    detour([liters, near, far, extra, efficiency]) {
      const savings = (near - far) * liters;
      const travel = fuel(extra, efficiency, near);
      const diff = Math.round(savings - travel);
      return [diff === 0 ? 'ほぼ同額' : (diff > 0 ? '遠い店で' : '近い店で') + yen(Math.abs(diff)) + 'お得',
        '余分に走る燃料代は約' + yen(travel) + '。' + (savings > 0 ? '追加距離が往復約' + (savings * efficiency / near).toFixed(1) + ' kmで差額がなくなります。' : '遠い店の単価は近い店と同じか、それ以上です。')];
    },
    hybrid([km, gas, hybrid, price, premium]) {
      const savings = fuel(km, gas, price) - fuel(km, hybrid, price);
      return [savings === 0 ? '同額' : (savings > 0 ? 'HV' : 'ガソリン車') + 'が' + yen(Math.abs(savings)) + 'お得',
        '年間の燃料代はガソリン車が' + yen(fuel(km, gas, price)) + '、HVが' + yen(fuel(km, hybrid, price)) + '。' +
        (premium === 0 ? '購入価格は同額です。' : savings > 0 ? '燃料代で購入差額を回収するまで約' + (premium / savings).toFixed(1) + '年です。' : '燃料代では購入差額を回収できません。')];
    },
  };
  function update() {
    const inputs = [...form.querySelectorAll('input')];
    const invalid = inputs.find(input => !input.validity.valid);
    const [headline, detail] = invalid
      ? ['—', invalid.labels[0].querySelector('span').textContent + 'の入力を確認してください。' + invalid.validationMessage]
      : calculators[form.dataset.calculator](inputs.map(input => input.valueAsNumber));
    result.textContent = headline;
    note.textContent = detail;
  }
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('input', update);
  form.addEventListener('reset', () => setTimeout(update, 0));
  update();
})();
