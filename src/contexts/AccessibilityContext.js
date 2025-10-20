import React, { createContext, useState, useContext, useEffect } from 'react';

const AccessibilityContext = createContext();

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};

const AccessibilityProvider = ({ children }) => {
  const [preferences, setPreferences] = useState({
    highContrast: false,
    fontSize: 'medium',
    ttsEnabled: false,
    language: 'en'
  });

  useEffect(() => {
    // Apply preferences to document
    if (preferences.highContrast) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }

    // Apply font size
    document.documentElement.style.fontSize = 
      preferences.fontSize === 'large' ? '120%' : 
      preferences.fontSize === 'small' ? '80%' : '100%';
  }, [preferences]);

  const updatePreference = (key, value) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const speak = (text) => {
    if (preferences.ttsEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = preferences.language === 'hi' ? 'hi-IN' : 'en-US';
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <AccessibilityContext.Provider value={{
      preferences,
      updatePreference,
      speak
    }}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export default AccessibilityProvider;
