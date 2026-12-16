(() => {
  const form = document.querySelector('[data-calculator]');
  const result = document.querySelector('#result');
  const note = document.querySelector('#detail');
  const yen = n => Math.round(n).toLocaleString('ja-JP') + '円';
  const fuel = (km, efficiency, price) => km / efficiency * price;
  const calculators = {
    maintenance([previous, current, parts, service]) {
      if (current < previous) return ['—', '今回の総走行距離は前回と同じか、それより大きい値にしてください。'];
      const km = (Math.round(current * 10) - Math.round(previous * 10)) / 10;
      return [km.toLocaleString('ja-JP') + ' km', '今回の整備費は部品・オイル代と工賃などを合わせて' + yen(parts + service) + 'です。'];
    },
    custom([budget, parts, shipping, service, extras]) {
      const total = parts + shipping + service + extras;
      const diff = budget - total;
      return [yen(total), diff === 0 ? '予算ぴったりです。' : diff > 0
        ? '予算はあと' + yen(diff) + '残ります。' : '予算を' + yen(-diff) + '超えています。'];
    },
    fuelLog([firstKm, firstLiters, secondKm, secondLiters]) {
      const ml = Math.round(firstLiters * 1000) + Math.round(secondLiters * 1000);
      const deciKm = Math.round(firstKm * 10) + Math.round(secondKm * 10);
      return [(deciKm * 100 / ml).toFixed(2) + ' km/L',
        '1区間目は' + (firstKm / firstLiters).toFixed(2) + ' km/L、2区間目は' + (secondKm / secondLiters).toFixed(2) + ' km/L。合計' + deciKm / 10 + ' kmで' + ml / 1000 + ' L使いました。'];
    },
    wash([price, volume, used, other, count]) {
      if (used > volume) return ['—', '1回に使う量はボトルの容量以下にしてください。'];
      const soap = Math.round(price * used / volume);
      const cost = soap + other;
      const detail = price ? '洗剤は1回約' + yen(soap) + '、1本で約' + (volume / used).toLocaleString('ja-JP', { maximumFractionDigits: 1 }) + '回分。' : '';
      return [yen(cost), detail + '月に' + count + '回なら月約' + yen(cost * count) + '、年間約' + yen(cost * count * 12) + 'です。'];
    },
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

  const copy = document.querySelector('[data-copy]');
  if (copy) {
    const template = document.querySelector('#template');
    const status = document.querySelector('.record-memo [role="status"]');
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(template.textContent);
        status.textContent = 'コピーしました。';
      } catch {
        const selection = window.getSelection();
        selection.selectAllChildren(template);
        status.textContent = '選択したひな形を手動でコピーしてください。';
      }
    });
  }
})();
