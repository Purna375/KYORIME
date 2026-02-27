/**
 * Coding Practice Scoring Service
 * 
 * CRITICAL: This service uses RULE-BASED LOGIC for scoring.
 * AI is NEVER involved in scoring or correctness judgment.
 * 
 * Scoring Algorithm:
 * - Base Score (80%): Test case pass rate
 * - Performance Bonus (15%): Time and memory efficiency
 * - Partial Credit (5%): Nearly correct solutions
 * 
 * Final Score: 0-100 (integer)
 */

class ScoringService {
    constructor() {
        // Scoring weights
        this.weights = {
            testCasePassRate: 0.80,    // 80% weight for correctness
            performance: 0.15,         // 15% weight for efficiency
            partialCredit: 0.05        // 5% weight for partial solutions
        };

        // Performance thresholds (as percentage of limits)
        this.performanceThresholds = {
            excellent: 0.25,   // <= 25% of limit
            good: 0.50,        // <= 50% of limit
            fair: 0.75,        // <= 75% of limit
            acceptable: 1.0    // <= 100% of limit
        };
    }

    /**
     * Calculate score for a submission
     * @param {Object} params - Scoring parameters
     * @param {Array} params.testResults - Array of test case results
     * @param {number} params.timeLimit - Problem time limit (ms)
     * @param {number} params.memoryLimit - Problem memory limit (KB)
     * @param {Array} params.testCaseWeights - Optional weights for each test case
     * @returns {Object} Score details
     */
    calculateScore({ testResults, timeLimit, memoryLimit, testCaseWeights = null }) {
        // 1. Calculate test case pass rate (main component)
        const testCaseScore = this._calculateTestCaseScore(testResults, testCaseWeights);

        // 2. Calculate performance bonus (time & memory efficiency)
        const performanceScore = this._calculatePerformanceScore(
            testResults,
            timeLimit,
            memoryLimit
        );

        // 3. Calculate partial credit (for nearly correct solutions)
        const partialCreditScore = this._calculatePartialCredit(testResults);

        // 4. Combine scores with weights
        const baseScore = (
            testCaseScore.percentage * this.weights.testCasePassRate +
            performanceScore.percentage * this.weights.performance +
            partialCreditScore.percentage * this.weights.partialCredit
        );

        // 5. Round to integer (0-100)
        const finalScore = Math.round(Math.max(0, Math.min(100, baseScore)));

        return {
            finalScore,
            breakdown: {
                testCaseScore: {
                    value: Math.round(testCaseScore.percentage),
                    weight: this.weights.testCasePassRate,
                    contribution: Math.round(testCaseScore.percentage * this.weights.testCasePassRate),
                    passed: testCaseScore.passed,
                    total: testCaseScore.total
                },
                performanceScore: {
                    value: Math.round(performanceScore.percentage),
                    weight: this.weights.performance,
                    contribution: Math.round(performanceScore.percentage * this.weights.performance),
                    timeEfficiency: performanceScore.timeEfficiency,
                    memoryEfficiency: performanceScore.memoryEfficiency
                },
                partialCreditScore: {
                    value: Math.round(partialCreditScore.percentage),
                    weight: this.weights.partialCredit,
                    contribution: Math.round(partialCreditScore.percentage * this.weights.partialCredit),
                    reason: partialCreditScore.reason
                }
            },
            metrics: {
                totalTests: testResults.length,
                passedTests: testResults.filter(t => t.status === 'Accepted').length,
                failedTests: testResults.filter(t => t.status !== 'Accepted').length,
                avgExecutionTime: this._calculateAverage(testResults, 'executionTime'),
                maxExecutionTime: this._calculateMax(testResults, 'executionTime'),
                avgMemoryUsed: this._calculateAverage(testResults, 'memoryUsed'),
                maxMemoryUsed: this._calculateMax(testResults, 'memoryUsed')
            }
        };
    }

    /**
     * Calculate test case pass rate score
     * @private
     */
    _calculateTestCaseScore(testResults, weights = null) {
        if (testResults.length === 0) {
            return { percentage: 0, passed: 0, total: 0 };
        }

        if (weights && weights.length === testResults.length) {
            // Weighted scoring
            let totalWeight = 0;
            let earnedWeight = 0;

            testResults.forEach((result, idx) => {
                const weight = weights[idx] || 1;
                totalWeight += weight;
                if (result.status === 'Accepted') {
                    earnedWeight += weight;
                }
            });

            return {
                percentage: (earnedWeight / totalWeight) * 100,
                passed: testResults.filter(t => t.status === 'Accepted').length,
                total: testResults.length
            };
        } else {
            // Equal weight for all tests
            const passed = testResults.filter(t => t.status === 'Accepted').length;
            const total = testResults.length;

            return {
                percentage: (passed / total) * 100,
                passed,
                total
            };
        }
    }

    /**
     * Calculate performance bonus based on time and memory efficiency
     * @private
     */
    _calculatePerformanceScore(testResults, timeLimit, memoryLimit) {
        // Only consider accepted test cases for performance
        const acceptedResults = testResults.filter(t => t.status === 'Accepted');

        if (acceptedResults.length === 0) {
            return {
                percentage: 0,
                timeEfficiency: 'N/A',
                memoryEfficiency: 'N/A'
            };
        }

        // Calculate average time and memory usage
        const avgTime = this._calculateAverage(acceptedResults, 'executionTime');
        const avgMemory = this._calculateAverage(acceptedResults, 'memoryUsed');

        // Calculate efficiency as percentage of limit
        const timeEfficiency = avgTime / timeLimit;
        const memoryEfficiency = avgMemory / memoryLimit;

        // Score based on efficiency
        const timeScore = this._getEfficiencyScore(timeEfficiency);
        const memoryScore = this._getEfficiencyScore(memoryEfficiency);

        // Average of time and memory scores
        const performancePercentage = ((timeScore + memoryScore) / 2);

        return {
            percentage: performancePercentage,
            timeEfficiency: this._getEfficiencyLabel(timeEfficiency),
            memoryEfficiency: this._getEfficiencyLabel(memoryEfficiency),
            avgTime: avgTime.toFixed(2),
            avgMemory: avgMemory.toFixed(2)
        };
    }

    /**
     * Get efficiency score based on usage percentage
     * @private
     */
    _getEfficiencyScore(usageRatio) {
        if (usageRatio <= this.performanceThresholds.excellent) {
            return 100;  // Excellent
        } else if (usageRatio <= this.performanceThresholds.good) {
            return 80;   // Good
        } else if (usageRatio <= this.performanceThresholds.fair) {
            return 60;   // Fair
        } else if (usageRatio <= this.performanceThresholds.acceptable) {
            return 40;   // Acceptable
        } else {
            return 0;    // Exceeded limits
        }
    }

    /**
     * Get efficiency label
     * @private
     */
    _getEfficiencyLabel(usageRatio) {
        if (usageRatio <= this.performanceThresholds.excellent) {
            return 'Excellent';
        } else if (usageRatio <= this.performanceThresholds.good) {
            return 'Good';
        } else if (usageRatio <= this.performanceThresholds.fair) {
            return 'Fair';
        } else if (usageRatio <= this.performanceThresholds.acceptable) {
            return 'Acceptable';
        } else {
            return 'Poor';
        }
    }

    /**
     * Calculate partial credit for nearly correct solutions
     * @private
     */
    _calculatePartialCredit(testResults) {
        const wrongAnswers = testResults.filter(t => t.status === 'Wrong Answer');
        const runtimeErrors = testResults.filter(t => t.status.includes('Runtime Error'));
        const timeouts = testResults.filter(t => t.status === 'Time Limit Exceeded');

        let partialPercentage = 0;
        let reason = '';

        // Award partial credit for wrong answers (logic is close but not perfect)
        if (wrongAnswers.length > 0 && wrongAnswers.length < testResults.length) {
            // Check if output is partially matching
            const partialMatches = wrongAnswers.filter(result => {
                if (!result.actualOutput || !result.expectedOutput) return false;
                
                // Simple similarity check: count matching lines
                const actualLines = result.actualOutput.split('\n');
                const expectedLines = result.expectedOutput.split('\n');
                const minLines = Math.min(actualLines.length, expectedLines.length);
                
                if (minLines === 0) return false;
                
                const matchingLines = actualLines.filter((line, idx) => 
                    idx < expectedLines.length && line.trim() === expectedLines[idx].trim()
                ).length;
                
                return matchingLines / expectedLines.length >= 0.5;  // At least 50% match
            });

            if (partialMatches.length > 0) {
                partialPercentage = 50;
                reason = 'Output partially matches expected results';
            }
        }

        // No partial credit for compilation errors or severe runtime errors
        if (testResults.some(t => t.status === 'Compilation Error')) {
            partialPercentage = 0;
            reason = 'Compilation error - no partial credit';
        }

        return {
            percentage: partialPercentage,
            reason: reason || 'No partial credit awarded'
        };
    }

    /**
     * Calculate average of a metric across test results
     * @private
     */
    _calculateAverage(testResults, metric) {
        const values = testResults
            .map(t => t[metric])
            .filter(v => v !== null && v !== undefined && !isNaN(v));

        if (values.length === 0) return 0;

        return values.reduce((sum, val) => sum + val, 0) / values.length;
    }

    /**
     * Calculate maximum of a metric across test results
     * @private
     */
    _calculateMax(testResults, metric) {
        const values = testResults
            .map(t => t[metric])
            .filter(v => v !== null && v !== undefined && !isNaN(v));

        if (values.length === 0) return 0;

        return Math.max(...values);
    }

    /**
     * Get performance rating based on score
     * @param {number} score - Score (0-100)
     * @returns {string} Performance rating
     */
    getPerformanceRating(score) {
        if (score >= 90) return 'Excellent';
        if (score >= 75) return 'Good';
        if (score >= 60) return 'Fair';
        if (score >= 40) return 'Needs Improvement';
        return 'Poor';
    }

    /**
     * Calculate job readiness contribution
     * Maps coding practice score to job readiness score contribution
     * @param {number} averageScore - User's average coding practice score
     * @param {number} problemsSolved - Total problems solved
     * @param {Object} difficultyBreakdown - {easy, medium, hard} counts
     * @returns {number} Job readiness contribution (0-100)
     */
    calculateJobReadinessContribution({ averageScore, problemsSolved, difficultyBreakdown }) {
        // Base score from average performance (60% weight)
        const performanceScore = averageScore * 0.6;

        // Volume score (25% weight) - max 25 points for 30+ problems
        const volumeScore = Math.min(25, (problemsSolved / 30) * 25);

        // Difficulty diversity score (15% weight)
        const { easy = 0, medium = 0, hard = 0 } = difficultyBreakdown;
        const diversityScore = this._calculateDiversityScore(easy, medium, hard);

        const readinessScore = performanceScore + volumeScore + diversityScore;

        return Math.round(Math.max(0, Math.min(100, readinessScore)));
    }

    /**
     * Calculate diversity score based on difficulty distribution
     * @private
     */
    _calculateDiversityScore(easy, medium, hard) {
        const total = easy + medium + hard;
        if (total === 0) return 0;

        // Award points for balanced difficulty distribution
        let diversityScore = 0;

        // Easy problems (max 5 points)
        diversityScore += Math.min(5, easy * 0.5);

        // Medium problems (max 7 points)
        diversityScore += Math.min(7, medium * 0.7);

        // Hard problems (max 8 points)
        diversityScore += Math.min(8, hard * 1.0);

        return Math.min(15, diversityScore);
    }
}

module.exports = new ScoringService();
