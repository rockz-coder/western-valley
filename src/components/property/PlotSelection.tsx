'use client'

import React, { createContext, useContext, useState } from 'react'

/**
 * Goldeneye: the plot the visitor picked in "Pick your plot".
 * Shared with the enquiry form ("I'm interested in plot A-04") and the hold form ("Hold A-04").
 */
export type SelectedPlot = { label: string; title: string } | null

type Ctx = { selected: SelectedPlot; setSelected: (plot: SelectedPlot) => void }

const PlotSelectionContext = createContext<Ctx>({ selected: null, setSelected: () => {} })

export const PlotSelectionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selected, setSelected] = useState<SelectedPlot>(null)
  return <PlotSelectionContext value={{ selected, setSelected }}>{children}</PlotSelectionContext>
}

export const usePlotSelection = () => useContext(PlotSelectionContext)
