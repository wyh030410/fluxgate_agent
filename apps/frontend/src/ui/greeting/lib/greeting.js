

export const const_r = 28800000;

export function fn_i(arg) {
  return Math.floor((arg + 28800000) / 86400000);
}

function fn_o() {
  return new Date().getHours();
}

export function greetingPeriod(arg) {
  const value = fn_o();
  return value >= 5 && value < 11 ? 'morning' : value >= 11 && value < 13 ? 'noon' : value >= 13 && value < 18 ? 'afternoon' : 'evening';
}
