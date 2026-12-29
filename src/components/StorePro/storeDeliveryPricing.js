export const normalizeDeliveryDestination = (value) =>
  String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ");

export function calculateDeliveryCharge(
  items,
  deliveryOption,
  destinationCity = "",
  destinationState = "",
) {
  let total = 0;
  const city = normalizeDeliveryDestination(destinationCity);
  const state = normalizeDeliveryDestination(destinationState);

  if (deliveryOption === "Collect at Store" || deliveryOption === "Office Address") {
    return 0;
  }
  if (!state) return null;

  for (const item of items) {
    if (item.deliveryPricingMode === "in_out_state_quantity") {
      const quantity = Number(item.qty ?? item.quantity);
      if (!Number.isSafeInteger(quantity) || quantity <= 0) return null;
      if (!normalizeDeliveryDestination(item.deliveryOriginState)) return null;
      const zone =
        normalizeDeliveryDestination(item.deliveryOriginState) === state
          ? "in_state"
          : "out_of_state";
      const band = item.deliveryBands?.find(
        (candidate) =>
          String(candidate.deliveryState || "").trim().toLowerCase().replace(/[\s-]+/g, "_") === zone &&
          Number(candidate.minItems) <= quantity &&
          (candidate.maxItems === null ||
            Number(candidate.maxItems) >= quantity),
      );
      if (!band || !Number.isFinite(Number(band.charge))) return null;
      total += Number(band.charge);
    } else if (item.deliveryPricingMode === "city_state_quantity") {
      const quantity = Number(item.qty ?? item.quantity);
      if (!Number.isSafeInteger(quantity) || quantity <= 0) return null;
      const band = item.deliveryBands?.find(
        (candidate) =>
          normalizeDeliveryDestination(candidate.deliveryCity) === city &&
          normalizeDeliveryDestination(candidate.deliveryState) === state &&
          Number(candidate.minItems) <= quantity &&
          (candidate.maxItems === null ||
            Number(candidate.maxItems) >= quantity),
      );
      if (!band || !Number.isFinite(Number(band.charge))) return null;
      total += Number(band.charge);
    } else if (
      item.deliveryPricingMode === "distance" ||
      item.deliveryPricingMode === "distance_quantity"
    ) {
      return null;
    } else {
      return null;
    }
  }
  return Math.round((total + Number.EPSILON) * 100) / 100;
}
