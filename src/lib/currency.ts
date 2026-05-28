// Currency formatting for Angola Kwanza (AOA/Akz)
export const CURRENCY_CODE = 'AOA';
export const CURRENCY_SYMBOL = 'Akz';

export const formatCurrency = (value: number): string => {
  return `${value.toLocaleString('pt-AO')} ${CURRENCY_SYMBOL}`;
};

export const formatCurrencyCompact = (value: number): string => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M ${CURRENCY_SYMBOL}`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K ${CURRENCY_SYMBOL}`;
  }
  return formatCurrency(value);
};
