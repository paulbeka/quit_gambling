export function formatCurrency(amount?: number) {
  if (amount === undefined || Number.isNaN(amount)) {
    return "Amount not set";
  }

  return `\u00a3${amount.toLocaleString("en-GB", {
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  })}`;
}

export function formatTimeRange(startTime: string, endTime: string) {
  return `${startTime}-${endTime}`;
}

export function pluralise(count: number, singular: string, plural = `${singular}s`) {
  return count === 1 ? singular : plural;
}
