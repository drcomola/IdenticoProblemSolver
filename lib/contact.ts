export function validName(name: string) {
  return name.length <= 80 && /^[\p{L}\p{M}][\p{L}\p{M} .'’\-]*$/u.test(name);
}
export function validContact(method: string, value: string) {
  if (method === "phone")
    return (
      value.length <= 32 &&
      /^\+?[0-9 ()./-]+$/.test(value) &&
      /^[0-9]{6,15}$/.test(value.replace(/\D/g, ""))
    );
  return (
    method === "email" &&
    value.length <= 180 &&
    /^[^\s<>@,;:]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(value)
  );
}
