"use client";

import * as React from "react";

type SpleshScreenContextValue = {
  open: boolean;
  show: () => void;
  hide: () => void;
};

const SpleshScreenContext = React.createContext<SpleshScreenContextValue>({
  open: false,
  show: () => {},
  hide: () => {},
});

export function SpleshScreenProvider({ open, children }: { open: boolean; children: React.ReactNode }) {
  const [held, setHeld] = React.useState(false);
  React.useEffect(() => {
    if (!open) setHeld(false);
  }, [open]);
  const visible = open || held;
  const show = React.useCallback(() => setHeld(true), []);
  const hide = React.useCallback(() => setHeld(false), []);
  const value = React.useMemo(() => ({ open: visible, show, hide }), [visible, show, hide]);
  return <SpleshScreenContext.Provider value={value}>{children}</SpleshScreenContext.Provider>;
}

export function useSpleshScreen() {
  return React.useContext(SpleshScreenContext);
}
