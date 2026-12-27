"use client";

import { createContext, useContext } from "react";

/** Whether the surrounding project panel is open. Defaults to open outside the accordion. */
export const PanelOpenContext = createContext(true);
export const usePanelOpen = () => useContext(PanelOpenContext);
