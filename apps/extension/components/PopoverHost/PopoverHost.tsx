import { useSyncExternalStore } from "react";
import {
  closePopover,
  getActive,
  keepPopover,
  subscribe,
} from "../../lib/popover-store";
import { ContractPopover } from "../ContractPopover/ContractPopover";

export function PopoverHost() {
  const active = useSyncExternalStore(subscribe, getActive);
  if (!active) return null;
  return (
    <ContractPopover
      id={active.id}
      network={active.network}
      entry={active.snapshot.entry}
      generatedAt={active.snapshot.generatedAt}
      x={active.x}
      top={active.top}
      bottom={active.bottom}
      onEnter={keepPopover}
      onLeave={closePopover}
    />
  );
}
