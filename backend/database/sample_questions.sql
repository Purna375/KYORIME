-- ⚠️ DEPRECATED: Static Sample Questions
-- 
-- This file is NO LONGER USED. Assessment questions are now generated dynamically
-- via Groq AI based on the role name entered by the user.
--
-- See: backend/src/services/groqService.js
-- 
-- Questions are tailored to the role and include:
-- - 10 basic (MCQ)
-- - 10 intermediate (MCQ)
-- - 10 advanced (MCQ + coding)
--
-- ==================================================================================

-- Sample Assessment Questions for Different Roles
-- This file contains sample questions for testing the job readiness assessment system

-- Full Stack Developer Questions

-- Basic Questions (10)
INSERT INTO public.assessment_questions (role_id, question_text, difficulty_level, options, correct_answer, skill_tested, points, explanation) VALUES
(1, 'What does HTML stand for?', 'basic', 
 '[{"text": "Hyper Text Markup Language"}, {"text": "High Tech Modern Language"}, {"text": "Home Tool Markup Language"}, {"text": "Hyperlinks and Text Markup Language"}]'::jsonb,
 'Hyper Text Markup Language', 'HTML/CSS', 1, 'HTML stands for Hyper Text Markup Language, which is the standard markup language for creating web pages.'),

(1, 'Which HTTP method is used to retrieve data from a server?', 'basic',
 '[{"text": "GET"}, {"text": "POST"}, {"text": "PUT"}, {"text": "DELETE"}]'::jsonb,
 'GET', 'HTTP/APIs', 1, 'GET method is used to retrieve data from a server without modifying it.'),

(1, 'What is the purpose of CSS?', 'basic',
 '[{"text": "To structure web content"}, {"text": "To style and layout web pages"}, {"text": "To add interactivity"}, {"text": "To manage databases"}]'::jsonb,
 'To style and layout web pages', 'HTML/CSS', 1, 'CSS (Cascading Style Sheets) is used to style and layout web pages.'),

(1, 'Which of the following is NOT a JavaScript data type?', 'basic',
 '[{"text": "String"}, {"text": "Boolean"}, {"text": "Character"}, {"text": "Number"}]'::jsonb,
 'Character', 'JavaScript', 1, 'JavaScript does not have a Character data type. It uses String instead.'),

(1, 'What does API stand for?', 'basic',
 '[{"text": "Application Programming Interface"}, {"text": "Advanced Programming Integration"}, {"text": "Automated Program Interaction"}, {"text": "Application Process Integration"}]'::jsonb,
 'Application Programming Interface', 'HTTP/APIs', 1, 'API stands for Application Programming Interface.'),

(1, 'What is the default port for HTTP?', 'basic',
 '[{"text": "80"}, {"text": "443"}, {"text": "8080"}, {"text": "3000"}]'::jsonb,
 '80', 'Networking', 1, 'HTTP uses port 80 by default, while HTTPS uses port 443.'),

(1, 'Which tag is used to create a hyperlink in HTML?', 'basic',
 '[{"text": "<a>"}, {"text": "<link>"}, {"text": "<href>"}, {"text": "<url>"}]'::jsonb,
 '<a>', 'HTML/CSS', 1, 'The <a> tag is used to create hyperlinks in HTML.'),

(1, 'What does DOM stand for?', 'basic',
 '[{"text": "Document Object Model"}, {"text": "Data Object Management"}, {"text": "Digital Optimization Method"}, {"text": "Dynamic Object Manipulation"}]'::jsonb,
 'Document Object Model', 'JavaScript', 1, 'DOM stands for Document Object Model, representing the structure of HTML documents.'),

(1, 'Which symbol is used for comments in JavaScript?', 'basic',
 '[{"text": "//"}, {"text": "#"}, {"text": "<!--"}, {"text": "**"}]'::jsonb,
 '//', 'JavaScript', 1, '// is used for single-line comments in JavaScript.'),

(1, 'What is the purpose of the <head> tag in HTML?', 'basic',
 '[{"text": "To display header content"}, {"text": "To contain metadata about the document"}, {"text": "To create headings"}, {"text": "To define the main content"}]'::jsonb,
 'To contain metadata about the document', 'HTML/CSS', 1, 'The <head> tag contains metadata and links to scripts and stylesheets.');

-- Intermediate Questions (10)
INSERT INTO public.assessment_questions (role_id, question_text, difficulty_level, options, correct_answer, skill_tested, points, explanation) VALUES
(1, 'What is a closure in JavaScript?', 'intermediate',
 '[{"text": "A function with access to its outer scope"}, {"text": "A way to close browser windows"}, {"text": "A data structure"}, {"text": "A loop construct"}]'::jsonb,
 'A function with access to its outer scope', 'JavaScript', 2, 'A closure is a function that has access to variables in its outer (enclosing) scope.'),

(1, 'Which HTTP status code indicates a successful response?', 'intermediate',
 '[{"text": "200"}, {"text": "404"}, {"text": "500"}, {"text": "301"}]'::jsonb,
 '200', 'HTTP/APIs', 2, 'HTTP status code 200 indicates a successful HTTP request.'),

(1, 'What is the difference between == and === in JavaScript?', 'intermediate',
 '[{"text": "=== checks type and value, == only checks value"}, {"text": "They are the same"}, {"text": "== is for strings, === for numbers"}, {"text": "=== is faster"}]'::jsonb,
 '=== checks type and value, == only checks value', 'JavaScript', 2, '=== performs strict equality comparison including type, while == performs type coercion.'),

(1, 'What is the purpose of async/await in JavaScript?', 'intermediate',
 '[{"text": "To handle asynchronous operations"}, {"text": "To create loops"}, {"text": "To define classes"}, {"text": "To import modules"}]'::jsonb,
 'To handle asynchronous operations', 'JavaScript', 2, 'async/await provides a cleaner syntax for working with Promises and asynchronous code.'),

(1, 'What does REST stand for in RESTful APIs?', 'intermediate',
 '[{"text": "Representational State Transfer"}, {"text": "Remote Execution State Transfer"}, {"text": "Reliable State Transmission"}, {"text": "Resource Execution Service Transfer"}]'::jsonb,
 'Representational State Transfer', 'HTTP/APIs', 2, 'REST stands for Representational State Transfer, an architectural style for designing networked applications.'),

(1, 'Which CSS property is used to make text bold?', 'intermediate',
 '[{"text": "font-weight"}, {"text": "text-style"}, {"text": "font-style"}, {"text": "text-weight"}]'::jsonb,
 'font-weight', 'HTML/CSS', 2, 'The font-weight property controls the boldness of text.'),

(1, 'What is middleware in Express.js?', 'intermediate',
 '[{"text": "Functions that execute during request-response cycle"}, {"text": "A database layer"}, {"text": "A routing mechanism"}, {"text": "A templating engine"}]'::jsonb,
 'Functions that execute during request-response cycle', 'Node.js', 2, 'Middleware functions have access to request and response objects and can modify them or end the cycle.'),

(1, 'What is the purpose of package.json?', 'intermediate',
 '[{"text": "To manage project dependencies and metadata"}, {"text": "To store user data"}, {"text": "To configure the web server"}, {"text": "To define routes"}]'::jsonb,
 'To manage project dependencies and metadata', 'Node.js', 2, 'package.json contains project metadata and lists dependencies.'),

(1, 'What does CORS stand for?', 'intermediate',
 '[{"text": "Cross-Origin Resource Sharing"}, {"text": "Central Origin Request System"}, {"text": "Cross-Origin Response Security"}, {"text": "Centralized Origin Resource System"}]'::jsonb,
 'Cross-Origin Resource Sharing', 'Security', 2, 'CORS is a mechanism that allows restricted resources to be requested from another domain.'),

(1, 'What is the virtual DOM in React?', 'intermediate',
 '[{"text": "A lightweight copy of the real DOM for performance"}, {"text": "A testing environment"}, {"text": "A database abstraction"}, {"text": "A routing system"}]'::jsonb,
 'A lightweight copy of the real DOM for performance', 'React', 2, 'Virtual DOM is a programming concept where a virtual representation of UI is kept in memory and synced with the real DOM.');

-- Advanced Questions (10)
INSERT INTO public.assessment_questions (role_id, question_text, difficulty_level, options, correct_answer, skill_tested, points, explanation) VALUES
(1, 'What is the time complexity of binary search?', 'advanced',
 '[{"text": "O(log n)"}, {"text": "O(n)"}, {"text": "O(n log n)"}, {"text": "O(n²)"}]'::jsonb,
 'O(log n)', 'Algorithms', 3, 'Binary search has O(log n) time complexity because it divides the search space in half each iteration.'),

(1, 'What is the purpose of database indexing?', 'advanced',
 '[{"text": "To improve query performance"}, {"text": "To encrypt data"}, {"text": "To backup data"}, {"text": "To compress data"}]'::jsonb,
 'To improve query performance', 'Database', 3, 'Indexes improve query performance by providing quick lookup paths to data.'),

(1, 'What is a race condition?', 'advanced',
 '[{"text": "When multiple processes access shared data concurrently"}, {"text": "A fast algorithm"}, {"text": "A database query optimization"}, {"text": "A network latency issue"}]'::jsonb,
 'When multiple processes access shared data concurrently', 'Concurrency', 3, 'A race condition occurs when the behavior depends on the sequence or timing of uncontrollable events.'),

(1, 'What is the CAP theorem in distributed systems?', 'advanced',
 '[{"text": "Consistency, Availability, Partition tolerance"}, {"text": "Cache, API, Performance"}, {"text": "Centralized, Asynchronous, Parallel"}, {"text": "Client, Application, Provider"}]'::jsonb,
 'Consistency, Availability, Partition tolerance', 'System Design', 3, 'CAP theorem states that a distributed system can only guarantee two of three: Consistency, Availability, Partition tolerance.'),

(1, 'What is memoization?', 'advanced',
 '[{"text": "Caching function results to avoid recomputation"}, {"text": "A memory management technique"}, {"text": "A database optimization"}, {"text": "A security feature"}]'::jsonb,
 'Caching function results to avoid recomputation', 'Optimization', 3, 'Memoization is an optimization technique that stores function results to avoid redundant calculations.'),

(1, 'What is the purpose of a load balancer?', 'advanced',
 '[{"text": "To distribute traffic across multiple servers"}, {"text": "To compress data"}, {"text": "To encrypt connections"}, {"text": "To cache static files"}]'::jsonb,
 'To distribute traffic across multiple servers', 'System Design', 3, 'Load balancers distribute incoming traffic across multiple servers to ensure reliability and performance.'),

(1, 'What is SQL injection and how can it be prevented?', 'advanced',
 '[{"text": "A security attack prevented by using parameterized queries"}, {"text": "A database optimization technique"}, {"text": "A way to improve query speed"}, {"text": "A data backup method"}]'::jsonb,
 'A security attack prevented by using parameterized queries', 'Security', 3, 'SQL injection is an attack that executes malicious SQL. Prevention includes using parameterized queries.'),

(1, 'What is the difference between horizontal and vertical scaling?', 'advanced',
 '[{"text": "Horizontal adds more servers, vertical adds more power to existing server"}, {"text": "They are the same"}, {"text": "Horizontal is for databases, vertical for applications"}, {"text": "Horizontal is cheaper"}]'::jsonb,
 'Horizontal adds more servers, vertical adds more power to existing server', 'System Design', 3, 'Horizontal scaling adds more machines, while vertical scaling adds resources to existing machines.'),

(1, 'What is a webhook?', 'advanced',
 '[{"text": "An HTTP callback for event-driven communication"}, {"text": "A database trigger"}, {"text": "A frontend framework"}, {"text": "A testing tool"}]'::jsonb,
 'An HTTP callback for event-driven communication', 'HTTP/APIs', 3, 'Webhooks are HTTP callbacks that send data to a URL when specific events occur.'),

(1, 'What is the purpose of Docker?', 'advanced',
 '[{"text": "To containerize applications for consistent deployment"}, {"text": "To write code"}, {"text": "To design databases"}, {"text": "To create user interfaces"}]'::jsonb,
 'To containerize applications for consistent deployment', 'DevOps', 3, 'Docker packages applications and dependencies into containers for consistent deployment across environments.');

-- Data Scientist Questions (role_id = 4)

-- Basic Questions (10)
INSERT INTO public.assessment_questions (role_id, question_text, difficulty_level, options, correct_answer, skill_tested, points, explanation) VALUES
(4, 'What does ML stand for in data science?', 'basic', 
 '[{"text": "Machine Learning"}, {"text": "Multiple Layers"}, {"text": "Main Logic"}, {"text": "Memory Load"}]'::jsonb,
 'Machine Learning', 'Machine Learning', 1, 'ML stands for Machine Learning, a subset of AI that enables systems to learn from data.'),

(4, 'Which Python library is commonly used for data manipulation?', 'basic',
 '[{"text": "pandas"}, {"text": "flask"}, {"text": "django"}, {"text": "requests"}]'::jsonb,
 'pandas', 'Python', 1, 'pandas is the most popular Python library for data manipulation and analysis.'),

(4, 'What is a DataFrame in pandas?', 'basic',
 '[{"text": "A 2-dimensional labeled data structure"}, {"text": "A neural network"}, {"text": "A database"}, {"text": "A plotting tool"}]'::jsonb,
 'A 2-dimensional labeled data structure', 'Python', 1, 'A DataFrame is a 2-dimensional labeled data structure with columns of potentially different types.'),

(4, 'What does SQL stand for?', 'basic',
 '[{"text": "Structured Query Language"}, {"text": "Simple Question Logic"}, {"text": "System Query Language"}, {"text": "Standard Queue List"}]'::jsonb,
 'Structured Query Language', 'SQL', 1, 'SQL stands for Structured Query Language, used for managing relational databases.'),

(4, 'Which of the following is a supervised learning algorithm?', 'basic',
 '[{"text": "Linear Regression"}, {"text": "K-Means Clustering"}, {"text": "PCA"}, {"text": "DBSCAN"}]'::jsonb,
 'Linear Regression', 'Machine Learning', 1, 'Linear Regression is a supervised learning algorithm that predicts a continuous output.'),

(4, 'What is the mean of the numbers [2, 4, 6, 8, 10]?', 'basic',
 '[{"text": "6"}, {"text": "5"}, {"text": "7"}, {"text": "8"}]'::jsonb,
 '6', 'Statistics', 1, 'Mean = (2+4+6+8+10)/5 = 30/5 = 6'),

(4, 'Which library is used for creating visualizations in Python?', 'basic',
 '[{"text": "matplotlib"}, {"text": "numpy"}, {"text": "scipy"}, {"text": "sklearn"}]'::jsonb,
 'matplotlib', 'Python', 1, 'matplotlib is the primary library for creating static, animated, and interactive visualizations in Python.'),

(4, 'What is the purpose of NumPy?', 'basic',
 '[{"text": "Numerical computing with arrays"}, {"text": "Web development"}, {"text": "Database management"}, {"text": "GUI development"}]'::jsonb,
 'Numerical computing with arrays', 'Python', 1, 'NumPy is used for efficient numerical computing with multi-dimensional arrays.'),

(4, 'What does CSV stand for?', 'basic',
 '[{"text": "Comma Separated Values"}, {"text": "Central System Values"}, {"text": "Complete Set Variables"}, {"text": "Compiled Source Values"}]'::jsonb,
 'Comma Separated Values', 'Data Formats', 1, 'CSV stands for Comma Separated Values, a common file format for tabular data.'),

(4, 'What is the median of [1, 3, 5, 7, 9]?', 'basic',
 '[{"text": "5"}, {"text": "3"}, {"text": "7"}, {"text": "6"}]'::jsonb,
 '5', 'Statistics', 1, 'The median is the middle value in a sorted list. Here it is 5.');

-- Intermediate Questions (10)
INSERT INTO public.assessment_questions (role_id, question_text, difficulty_level, options, correct_answer, skill_tested, points, explanation) VALUES
(4, 'What is overfitting in machine learning?', 'intermediate',
 '[{"text": "When model performs well on training but poorly on test data"}, {"text": "When model is too simple"}, {"text": "When data is insufficient"}, {"text": "When training is too fast"}]'::jsonb,
 'When model performs well on training but poorly on test data', 'Machine Learning', 2, 'Overfitting occurs when a model learns training data too well, including noise, and fails to generalize.'),

(4, 'What is the purpose of train-test split?', 'intermediate',
 '[{"text": "To evaluate model performance on unseen data"}, {"text": "To increase training speed"}, {"text": "To reduce data size"}, {"text": "To clean data"}]'::jsonb,
 'To evaluate model performance on unseen data', 'Machine Learning', 2, 'Train-test split separates data to train the model and evaluate its performance on unseen data.'),

(4, 'What is feature engineering?', 'intermediate',
 '[{"text": "Creating new features from existing data"}, {"text": "Removing outliers"}, {"text": "Normalizing data"}, {"text": "Splitting data"}]'::jsonb,
 'Creating new features from existing data', 'Machine Learning', 2, 'Feature engineering involves creating new features from raw data to improve model performance.'),

(4, 'What does ROC curve stand for?', 'intermediate',
 '[{"text": "Receiver Operating Characteristic"}, {"text": "Rate Of Change"}, {"text": "Random Output Calculation"}, {"text": "Regression Output Curve"}]'::jsonb,
 'Receiver Operating Characteristic', 'Machine Learning', 2, 'ROC curve is a graphical plot showing the performance of a classification model.'),

(4, 'What is normalization in data preprocessing?', 'intermediate',
 '[{"text": "Scaling features to a standard range"}, {"text": "Removing duplicates"}, {"text": "Filling missing values"}, {"text": "Encoding categorical variables"}]'::jsonb,
 'Scaling features to a standard range', 'Data Preprocessing', 2, 'Normalization scales numerical features to a standard range, typically 0-1.'),

(4, 'What is a confusion matrix?', 'intermediate',
 '[{"text": "A table showing predicted vs actual classifications"}, {"text": "A correlation matrix"}, {"text": "A data visualization"}, {"text": "A feature matrix"}]'::jsonb,
 'A table showing predicted vs actual classifications', 'Machine Learning', 2, 'A confusion matrix shows the performance of a classification model with true/false positives/negatives.'),

(4, 'What is the purpose of cross-validation?', 'intermediate',
 '[{"text": "To assess model performance more reliably"}, {"text": "To clean data"}, {"text": "To visualize results"}, {"text": "To reduce training time"}]'::jsonb,
 'To assess model performance more reliably', 'Machine Learning', 2, 'Cross-validation splits data into multiple folds to get a more reliable performance estimate.'),

(4, 'What is gradient descent?', 'intermediate',
 '[{"text": "An optimization algorithm to minimize loss"}, {"text": "A data cleaning method"}, {"text": "A visualization technique"}, {"text": "A sampling method"}]'::jsonb,
 'An optimization algorithm to minimize loss', 'Machine Learning', 2, 'Gradient descent iteratively adjusts parameters to minimize the loss function.'),

(4, 'What is p-value in statistics?', 'intermediate',
 '[{"text": "Probability of obtaining results given null hypothesis is true"}, {"text": "Performance metric"}, {"text": "Prediction accuracy"}, {"text": "Percentage value"}]'::jsonb,
 'Probability of obtaining results given null hypothesis is true', 'Statistics', 2, 'A p-value measures the probability of observing the results if the null hypothesis is true.'),

(4, 'What is the difference between bagging and boosting?', 'intermediate',
 '[{"text": "Bagging trains in parallel, boosting trains sequentially"}, {"text": "They are the same"}, {"text": "Bagging is for regression, boosting for classification"}, {"text": "Boosting is faster"}]'::jsonb,
 'Bagging trains in parallel, boosting trains sequentially', 'Machine Learning', 2, 'Bagging trains models independently in parallel, while boosting trains them sequentially with error correction.');

-- Advanced Questions (10)
INSERT INTO public.assessment_questions (role_id, question_text, difficulty_level, options, correct_answer, skill_tested, points, explanation) VALUES
(4, 'What is the bias-variance tradeoff?', 'advanced',
 '[{"text": "Balance between underfitting and overfitting"}, {"text": "A data cleaning technique"}, {"text": "A sampling method"}, {"text": "A visualization concept"}]'::jsonb,
 'Balance between underfitting and overfitting', 'Machine Learning', 3, 'Bias-variance tradeoff is the balance between model simplicity (high bias) and complexity (high variance).'),

(4, 'What is regularization in machine learning?', 'advanced',
 '[{"text": "Technique to prevent overfitting by penalizing complex models"}, {"text": "Data normalization"}, {"text": "Feature selection"}, {"text": "Data augmentation"}]'::jsonb,
 'Technique to prevent overfitting by penalizing complex models', 'Machine Learning', 3, 'Regularization adds a penalty term to the loss function to discourage complex models and prevent overfitting.'),

(4, 'What is the difference between L1 and L2 regularization?', 'advanced',
 '[{"text": "L1 can zero out features, L2 reduces all weights"}, {"text": "They are the same"}, {"text": "L1 is faster"}, {"text": "L2 is only for neural networks"}]'::jsonb,
 'L1 can zero out features, L2 reduces all weights', 'Machine Learning', 3, 'L1 (Lasso) can set coefficients to zero for feature selection, while L2 (Ridge) shrinks all coefficients.'),

(4, 'What is dimensionality reduction?', 'advanced',
 '[{"text": "Reducing number of features while preserving information"}, {"text": "Removing outliers"}, {"text": "Sampling data"}, {"text": "Cleaning data"}]'::jsonb,
 'Reducing number of features while preserving information', 'Machine Learning', 3, 'Dimensionality reduction techniques like PCA reduce features while retaining important information.'),

(4, 'What is the Central Limit Theorem?', 'advanced',
 '[{"text": "Sample means approach normal distribution as sample size increases"}, {"text": "All data is normally distributed"}, {"text": "Larger samples are always better"}, {"text": "Mean equals median"}]'::jsonb,
 'Sample means approach normal distribution as sample size increases', 'Statistics', 3, 'CLT states that sample means tend toward a normal distribution regardless of the population distribution.'),

(4, 'What is an ensemble method in machine learning?', 'advanced',
 '[{"text": "Combining multiple models to improve predictions"}, {"text": "Training one large model"}, {"text": "A data preprocessing technique"}, {"text": "A visualization method"}]'::jsonb,
 'Combining multiple models to improve predictions', 'Machine Learning', 3, 'Ensemble methods combine predictions from multiple models to achieve better performance than any single model.'),

(4, 'What is the purpose of dropout in neural networks?', 'advanced',
 '[{"text": "To prevent overfitting by randomly dropping neurons"}, {"text": "To speed up training"}, {"text": "To reduce model size"}, {"text": "To normalize activations"}]'::jsonb,
 'To prevent overfitting by randomly dropping neurons', 'Deep Learning', 3, 'Dropout randomly deactivates neurons during training to prevent overfitting and improve generalization.'),

(4, 'What is A/B testing?', 'advanced',
 '[{"text": "Comparing two versions to determine which performs better"}, {"text": "Testing data quality"}, {"text": "Validating model accuracy"}, {"text": "Debugging code"}]'::jsonb,
 'Comparing two versions to determine which performs better', 'Statistics', 3, 'A/B testing is a statistical method to compare two variants to determine which performs better.'),

(4, 'What is the curse of dimensionality?', 'advanced',
 '[{"text": "Problems arising from high-dimensional data"}, {"text": "Data storage issues"}, {"text": "Slow computation"}, {"text": "Missing values"}]'::jsonb,
 'Problems arising from high-dimensional data', 'Machine Learning', 3, 'The curse of dimensionality refers to phenomena that arise when analyzing high-dimensional data.'),

(4, 'What is the purpose of batch normalization?', 'advanced',
 '[{"text": "To normalize layer inputs for stable training"}, {"text": "To process data in batches"}, {"text": "To reduce training time"}, {"text": "To prevent overfitting"}]'::jsonb,
 'To normalize layer inputs for stable training', 'Deep Learning', 3, 'Batch normalization normalizes the inputs of each layer to accelerate training and improve stability.');

-- Note: Questions for other roles can be added similarly
