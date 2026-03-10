/**
 * 禁用年份
 */
export const disabledDate = (time) => {
  const currentYear = new Date().getFullYear()
  const year = time.getFullYear()
  return year < 2025 || year > currentYear
}
