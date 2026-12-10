export function getWhatsAppContactUrl(
  phone: string,
  studentName: string,
  programInterest: string,
) {
  const input = phone.trim();
  const digits = input.replace(/\D/g, "");
  let internationalNumber: string | null = null;

  if (input.startsWith("+234") || digits.startsWith("234")) {
    internationalNumber = digits.length === 13 ? digits : null;
  } else if (input.startsWith("0")) {
    internationalNumber =
      digits.length === 11 ? `234${digits.slice(1)}` : null;
  } else if (input.startsWith("+") && digits.length >= 8 && digits.length <= 15) {
    internationalNumber = digits;
  }

  if (!internationalNumber) return null;

  const greeting = `Hello ${studentName}, I'm contacting you from IOLA about your interest in ${programInterest}.`;
  const query = new URLSearchParams({ text: greeting });
  return `https://wa.me/${internationalNumber}?${query.toString()}`;
}
