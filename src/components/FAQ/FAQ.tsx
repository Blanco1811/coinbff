'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiChevronDown, FiHelpCircle } from 'react-icons/fi';
import { useFAQ } from './useFAQ';
import './FAQ.css';

interface FAQItemData {
  id: string;
  questionKey: string;
  answerKey: string;
}

const faqData: FAQItemData[] = [
  { id: 'q1', questionKey: 'faq.q1.question', answerKey: 'faq.q1.answer' },
  { id: 'q2', questionKey: 'faq.q2.question', answerKey: 'faq.q2.answer' },
  { id: 'q3', questionKey: 'faq.q3.question', answerKey: 'faq.q3.answer' },
  { id: 'q4', questionKey: 'faq.q4.question', answerKey: 'faq.q4.answer' },
  { id: 'q5', questionKey: 'faq.q5.question', answerKey: 'faq.q5.answer' },
];

const FAQ: React.FC = () => {
  const { t } = useTranslation();
  const translatedFAQItems = faqData.map(item => ({
    ...item,
    question: t(item.questionKey),
    answer: t(item.answerKey),
  }));
  const { faqItems, openItemId, toggleItem } = useFAQ(translatedFAQItems);

  return (
    <div className="faq-container">
      <motion.div 
        className="faq-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <FiHelpCircle className="faq-header-icon" />
        <h1 className="faq-title">{t('faq.title')}</h1>
      </motion.div>
      <div className="faq-list">
        {faqItems.map((item) => (
          <motion.div
            key={item.id}
            className="faq-item"
            layout
            initial={{ borderRadius: 10 }}
          >
            <motion.div
              className="faq-question-header"
              onClick={() => toggleItem(item.id)}
              whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.1)'}}
            >
              <h2 className="faq-question">{item.question}</h2>
              <motion.div
                animate={{ rotate: openItemId === item.id ? 180 : 0 }}
                transition={{ duration: 0.3 }}
              >
                <FiChevronDown className="faq-icon" />
              </motion.div>
            </motion.div>
            <AnimatePresence>
              {openItemId === item.id && (
                <motion.div
                  className="faq-answer-content"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                >
                  <p className="faq-answer">{item.answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default FAQ;
