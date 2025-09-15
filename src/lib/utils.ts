import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPhoneNumber(phone: string | number): string {
  const phoneStr = String(phone).replace(/\D/g, "");

  if (phoneStr.length < 13) {
  const countryCode = phoneStr.substring(0, 2);
  const firstPart = phoneStr.substring(2, 6);
  const secondPart = phoneStr.substring(6, 12);

  return `+${countryCode} ${firstPart}-${secondPart}`;
  } else if (phoneStr.length < 12) {
    const firstPart = phoneStr.substring(0, phoneStr.length - 6);
    const secondPart = phoneStr.substring(phoneStr.length - 6, phoneStr.length);
    return `${firstPart}-${secondPart}`;
  }

  const countryCode = phoneStr.substring(0, 2);
  const areaCode = phoneStr.substring(2, 4);
  const firstPart = phoneStr.substring(4, 9);
  const secondPart = phoneStr.substring(9, 13);

  return `+${countryCode} (${areaCode}) ${firstPart}-${secondPart}`;
}

export function formatWhatsAppNumber(value: string): string {
  // Remove tudo que não for número
  const numbers = value.replace(/\D/g, "");

  // Se não tiver números, retorna apenas o prefixo
  if (!numbers) return "+55 ";

  // Remove o 55 inicial se existir (será adicionado automaticamente)
  const cleanNumber = numbers.startsWith("55") ? numbers.slice(2) : numbers;

  // Limita a 11 dígitos (DDD + número)
  const limitedNumber = cleanNumber.slice(0, 11);

  // Se não tiver nenhum dígito, retorna apenas o prefixo
  if (!limitedNumber) return "+55 ";

  // Formata progressivamente conforme o usuário digita
  if (limitedNumber.length <= 2) {
    return `+55 (${limitedNumber}`;
  }
  
  if (limitedNumber.length <= 7) {
    return `+55 (${limitedNumber.slice(0, 2)}) ${limitedNumber.slice(2)}`;
  }

  if (limitedNumber.length <= 11) {
    return `+55 (${limitedNumber.slice(0, 2)}) ${limitedNumber.slice(2, 7)}-${limitedNumber.slice(7)}`;
  }

  return `+55 (${limitedNumber.slice(0, 2)}) ${limitedNumber.slice(2, 7)}-${limitedNumber.slice(7, 11)}`;
}

export function removeAllNonNumeric(value?: string): string {
  console.log("value", value);
  return value?.replace(/\D/g, "") || "";
}
