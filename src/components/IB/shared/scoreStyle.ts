export function getScoreColor(total: number): string {
  return total >= 80
    ? "#3cb371"
    : total >= 60
      ? "#e8913a"
      : total >= 40
        ? "#df7a36"
        : "#e0524f";
}

export function getScoreLabel(total: number): string {
  return total >= 80
    ? "Strong Deal"
    : total >= 60
      ? "Solid Deal"
      : total >= 40
        ? "Weak Deal"
        : "Poor Deal";
}
