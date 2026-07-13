export const mobileBrands = [
  "Samsung",
  "Apple",
  "Infinix",
  "Vivo",
  "Oppo",
  "Xiaomi (Mi / Redmi / Poco)",
  "Tecno",
  "Realme",
  "Nokia",
  "Huawei",
  "Motorola",
  "Itel",
];

export function isAppleMobile(mobileOrBrand) {
  const brand =
    typeof mobileOrBrand === "string" ? mobileOrBrand : mobileOrBrand?.brand;
  return String(brand || "").toLowerCase() === "apple";
}

export function mobileSpecLabel(mobile) {
  return isAppleMobile(mobile) ? "Battery Health" : "RAM";
}

export function mobileSpecValue(mobile) {
  return isAppleMobile(mobile)
    ? mobile.batteryHealth || mobile.ram || ""
    : mobile.ram || "";
}

export function mobileSpecText(mobile) {
  const value = mobileSpecValue(mobile);
  return value ? `${mobile.storage} / ${value}` : mobile.storage;
}

export function ptaStatusText(status) {
  const labels = {
    approved: "PTA Approved",
    non_pta: "Non-PTA",
    cpid: "CPID",
    patched: "Patched",
    gevey: "Gevey",
    unknown: "PTA not mentioned",
  };
  return labels[status] || labels.unknown;
}

export function productTrustSpecs(mobile) {
  return [
    ["Storage", mobile.storage],
    [mobileSpecLabel(mobile), mobileSpecValue(mobile)],
    ["Color", mobile.color],
    ["PTA", ptaStatusText(mobile.ptaStatus)],
    ["Warranty", mobile.warranty],
    ["Accessories", mobile.accessories],
  ].filter(([, value]) => value);
}
