"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { IconLoader2 } from "@tabler/icons-react";
import useApi from "@/utils/api";
import { useAuth } from "@/contexts/AuthContext";
import QuizInterface from "../../_components/QuizInterface";

export default function QuizPage() {
    const { quizId } = useParams();
    const router = useRouter();
    const { realQuizApi } = useApi();
    const { user } = useAuth();

    const [loading, setLoading] = useState(true);
    const [quizInfo, setQuizInfo] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchQuizData = async () => {
            try {
                setLoading(true);

                // Check if it's a mock quiz first
                if (quizId.startsWith('mock_quiz_')) {
                    const savedQuiz = localStorage.getItem("currentQuiz");
                    const savedQuestions = localStorage.getItem(`mock_quiz_data_${quizId}`);

                    if (savedQuiz && savedQuestions) {
                        const parsedQuiz = JSON.parse(savedQuiz);
                        const parsedQuestions = JSON.parse(savedQuestions);

                        // Check if IDs match
                        if (parsedQuiz.quizId === quizId) {
                            setQuizInfo({
                                quizId: quizId,
                                topic: parsedQuiz.topic,
                                difficulty: parsedQuiz.difficulty,
                                quizTool: parsedQuiz.quizTool
                            });

                            // Format questions to hide answer
                            const formattedQuestions = parsedQuestions.map(q => ({
                                ...q,
                                correctAnswer: null, // Hide answer
                            }));

                            setQuestions(formattedQuestions);
                            setLoading(false);
                            return; // Stop execution here for mock quizzes
                        }
                    }
                    throw new Error("Mock quiz data found but invalid or missing details");
                }

                // Fetch real quiz details
                const quizResponse = await realQuizApi.getQuiz(quizId);

                if (!quizResponse.success) {
                    throw new Error("Failed to load quiz details");
                }

                // Fetch questions
                const questionsResponse = await realQuizApi.getQuestions(quizId);

                if (!questionsResponse.success) {
                    throw new Error("Failed to load questions");
                }

                // Format questions
                const formattedQuestions = questionsResponse.questions.map((q) => ({
                    id: q.id,
                    question: q.question_text,
                    options: q.options,
                    correctAnswer: null, // Hide answer
                    difficulty: quizResponse.quiz.difficulty,
                    points: q.points || 1,
                }));

                setQuizInfo({
                    quizId: quizId,
                    topic: quizResponse.quiz.topic,
                    difficulty: quizResponse.quiz.difficulty,
                    quizTool: {
                        name: "Quiz", // You might want to map this based on type if available
                        category: quizResponse.quiz.topic
                    }
                });
                setQuestions(formattedQuestions);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching quiz:", err);
                setError(err.message);
                setLoading(false);
            }
        };

        if (quizId) {
            fetchQuizData();
        }
    }, [quizId]);

    const handleClose = () => {
        router.push("/dashboard/quizes-comp");
    };

    const handleComplete = (result) => {
        // Navigate to result page
        router.push(`/dashboard/quizes-comp/quiz/${quizId}/result`);
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-950 text-white">
                <IconLoader2 className="w-12 h-12 text-cyan-500 animate-spin mb-4" />
                <p className="text-gray-400">Loading your quiz...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-950 text-white">
                <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-xl max-w-md text-center">
                    <h3 className="text-xl font-bold text-red-500 mb-2">Error Loading Quiz</h3>
                    <p className="text-gray-400 mb-4">{error}</p>
                    <button
                        onClick={() => router.push("/dashboard/quizes-comp")}
                        className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg transition-colors"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    return (
        <QuizInterface
            quizInfo={quizInfo}
            questions={questions}
            onClose={handleClose}
            onComplete={handleComplete}
        />
    );
}
