import { City, State } from "country-state-city";

export const INDIA_STATES = State.getStatesOfCountry("IN")
  .map(({ isoCode, name }) => ({ isoCode, name }))
  .sort((left, right) => left.name.localeCompare(right.name));

export function getIndiaCitiesForState(stateName) {
  const state = INDIA_STATES.find(({ name }) => name === stateName);
  if (!state) return [];

  return [
    ...new Set(
      City.getCitiesOfState("IN", state.isoCode)
        .map(({ name }) => name)
        .filter(Boolean),
    ),
  ].sort((left, right) => left.localeCompare(right));
}
