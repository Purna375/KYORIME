"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { IconLoader2, IconAlertTriangle } from "@tabler/icons-react";
import QuizResults from "../../../_components/QuizResults";

export default function QuizResultPage() {
    const { quizId } = useParams();
    const router = useRouter();
    const [resultData, setResultData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Try to get result from localStorage
        // In a real app, you might fetch this from an API endpoint: /api/quiz/{quizId}/result
        const storedResult = localStorage.getItem("lastQuizResult");

        if (storedResult) {
            try {
                const parsedResult = JSON.parse(storedResult);
                // Verify it matches the current quizId to avoid showing stale data
                if (parsedResult.quizInfo.quizId === quizId) {
                    let resultWithAnswers = parsedResult;

                    // If it's a mock quiz, we might need to inject the real answers from storage
                    // because the frontend didn't have them during the quiz
                    if (quizId.startsWith('mock_quiz_') && !parsedResult.results.detailedAnswers) {
                        const savedQuestions = localStorage.getItem(`mock_quiz_data_${quizId}`);
                        if (savedQuestions) {
                            try {
                                const parsedQuestions = JSON.parse(savedQuestions);
                                // Map answers
                                const detailedAnswers = parsedQuestions.map((q, idx) => {
                                    const userAnswerIndex = parsedResult.results.answers[idx] !== undefined
                                        ? parseInt(parsedResult.results.answers[idx])
                                        : -1;

                                    // In our mock generator, correctAnswer is stored in the question object proper
                                    // But when we loaded it into the quiz page, we hid it.
                                    // In localStorage `mock_quiz_data_...`, the full object IS stored.
                                    const realCorrectAnswer = q.correctAnswer;

                                    return {
                                        index: idx,
                                        question: q.question,
                                        options: q.options,
                                        userAnswer: userAnswerIndex,
                                        correctAnswer: realCorrectAnswer,
                                        isCorrect: userAnswerIndex === realCorrectAnswer
                                    };
                                });

                                resultWithAnswers = {
                                    ...parsedResult,
                                    results: {
                                        ...parsedResult.results,
                                        detailedAnswers
                                    }
                                };
                            } catch (e) {
                                console.error("Error hydrating mock answers", e);
                            }
                        }
                    }

                    setResultData(resultWithAnswers);
                } else {
                    console.warn("Stored result does not match current quiz ID");
                }
            } catch (e) {
                console.error("Failed to parse result data", e);
            }
        }
        setLoading(false);
    }, [quizId]);

    const handleClose = () => {
        // Clear the stored result
        localStorage.removeItem("lastQuizResult");
        router.push("/dashboard/quizes-comp");
    };

    const handleRetry = () => {
        localStorage.removeItem("lastQuizResult");
        router.push(`/dashboard/quizes-comp/quiz/${quizId}`);
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-950 text-white">
                <IconLoader2 className="w-12 h-12 text-cyan-500 animate-spin mb-4" />
                <p className="text-gray-400">Loading results...</p>
            </div>
        );
    }

    if (!resultData) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-950 text-white p-4">
                <div className="bg-neutral-900 border border-neutral-800 p-8 rounded-2xl max-w-md text-center">
                    <IconAlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-white mb-2">Results Not Found</h3>
                    <p className="text-gray-400 mb-6">
                        We couldn't find the detailed results for this quiz. This might happen if you refreshed the page or if the session expired.
                    </p>
                    <button
                        onClick={() => router.push("/dashboard/quizes-comp")}
                        className="px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl font-bold transition-all"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <QuizResults
            quizInfo={resultData.quizInfo}
            results={resultData.results}
            onClose={handleClose}
            onRetry={handleRetry}
        />
    );
}
