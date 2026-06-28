import { useState, useCallback } from 'react';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export const useFAQ = (initialItems: FAQItem[]) => {
  const [faqItems] = useState<FAQItem[]>(initialItems);
  const [openItemId, setOpenItemId] = useState<string | null>(null);

  const toggleItem = useCallback((id: string) => {
    setOpenItemId(prevId => (prevId === id ? null : id));
  }, []);

  return {
    faqItems,
    openItemId,
    toggleItem,
  };
};
