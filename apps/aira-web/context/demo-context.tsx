'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface DemoContextType {
  lastCreatedRuleTitle: string | null;
  setLastCreatedRuleTitle: (title: string | null) => void;
}

const DemoContext = createContext<DemoContextType | undefined>(undefined);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [lastCreatedRuleTitle, setLastCreatedRuleTitle] = useState<string | null>(null);

  return (
    <DemoContext.Provider value={{ lastCreatedRuleTitle, setLastCreatedRuleTitle }}>
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (context === undefined) {
    throw new Error('useDemo must be used within a DemoProvider');
  }
  return context;
}
