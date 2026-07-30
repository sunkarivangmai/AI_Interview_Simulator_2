import React, { createContext, useContext, useState } from 'react';

const InterviewContext = createContext();

export const InterviewProvider = ({ children }) => {
  const [activeInterview, setActiveInterview] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [interviewMode, setInterviewMode] = useState('Mixed'); // Voice, Text, Mixed
  const [isRecording, setIsRecording] = useState(false);
  const [userTranscript, setUserTranscript] = useState('');

  const resetSession = () => {
    setActiveInterview(null);
    setCurrentQuestionIndex(0);
    setUserTranscript('');
    setIsRecording(false);
  };

  return (
    <InterviewContext.Provider
      value={{
        activeInterview,
        setActiveInterview,
        currentQuestionIndex,
        setCurrentQuestionIndex,
        interviewMode,
        setInterviewMode,
        isRecording,
        setIsRecording,
        userTranscript,
        setUserTranscript,
        resetSession,
      }}
    >
      {children}
    </InterviewContext.Provider>
  );
};

export const useInterview = () => useContext(InterviewContext);
