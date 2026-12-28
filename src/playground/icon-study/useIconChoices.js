import { useAddress, write } from '../tools/address.js';
import { families, marks, shares } from '#studies/icons/marks.js';

const keys = Object.keys(marks);
export const columns = ['Fine pen', ...families];
export const brush = columns.indexOf('Brush');
export const brushSet = Object.fromEntries(keys.map((key) => [key, brush]));

/** Keep the chosen column for each row and the Brush version of Share in the study address. */
export function useIconChoices() {
  const params = new URLSearchParams(useAddress().split('?')[1]);
  const choices = params.get('picks') ?? '';
  const chosen = Object.fromEntries(keys.map((key, i) => {
    const index = Number(choices[i]);
    return [key, columns[index] ? index : brush];
  }));
  const focused = keys.includes(params.get('icon')) ? params.get('icon') : 'forward';
  const share = Object.hasOwn(shares, params.get('share')) ? params.get('share') : 'bowl';
  const picks = (index, name) => keys.map((key) => !name || key === name ? index : chosen[key]).join('');
  return {
    chosen,
    focused,
    share,
    actual: params.get('size') === 'site',
    choose: (index, name) => write({ picks: picks(index, name), icon: name ?? focused }),
    chooseShare: (id) => write({ share: id, icon: 'share', picks: picks(brush, 'share') }),
    setActual: (small) => write({ size: small ? 'site' : null }),
  };
}
