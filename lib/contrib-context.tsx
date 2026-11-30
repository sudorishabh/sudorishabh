'use client';

import { createContext, useContext } from 'react';
import type { Contrib } from './contrib';

/*
  The contribution grid is loaded on the server and handed to the portfolio,
  which shares it here with the hero matrix, its legend and the open-source
  summary. null means no data: those parts fall back or hide.
*/
const ContribContext = createContext<Contrib | null>(null);

export const ContribProvider = ContribContext.Provider;

export function useContrib(): Contrib | null {
  return useContext(ContribContext);
}
