-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Main tests table
CREATE TABLE IF NOT EXISTS tests (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    source_website TEXT,
    source_url TEXT,
    title TEXT NOT NULL,
    grade TEXT,
    city_province TEXT,
    subject TEXT,
    topic_tags TEXT, -- Comma-separated tags
    exam_type TEXT,
    year TEXT,
    difficulty TEXT,
    full_text TEXT,
    image_pdf_reference TEXT,
    extracted_questions TEXT, -- Newline-separated questions
    similarity_vector VECTOR(384), -- For similarity search
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Collections table
CREATE TABLE IF NOT EXISTS collections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Collection items junction table
CREATE TABLE IF NOT EXISTS collection_items (
    collection_id UUID REFERENCES collections(id) ON DELETE CASCADE,
    test_id BIGINT REFERENCES tests(id) ON DELETE CASCADE,
    added_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (collection_id, test_id)
);

-- Indexes for better search performance
CREATE INDEX IF NOT EXISTS idx_tests_grade ON tests(grade);
CREATE INDEX IF NOT EXISTS idx_tests_subject ON tests(subject);
CREATE INDEX IF NOT EXISTS idx_tests_exam_type ON tests(exam_type);
CREATE INDEX IF NOT EXISTS idx_tests_year ON tests(year);
CREATE INDEX IF NOT EXISTS idx_tests_city_province ON tests(city_province);
CREATE INDEX IF NOT EXISTS idx_tests_topic_tags ON tests USING gin(to_tsvector('english', topic_tags));
CREATE INDEX IF NOT EXISTS idx_tests_full_text ON tests USING gin(to_tsvector('english', full_text));

-- Vector index for similarity search
CREATE INDEX IF NOT EXISTS idx_tests_similarity_vector ON tests USING ivfflat (similarity_vector vector_cosine_ops);

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_tests_updated_at BEFORE UPDATE ON tests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_collections_updated_at BEFORE UPDATE ON collections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Sample data for testing
INSERT INTO tests (
    title, grade, city_province, subject, topic_tags, exam_type, year, difficulty,
    source_website, source_url, full_text, extracted_questions, similarity_vector
) VALUES 
(
    'Grade 5 Midterm Math Test',
    '5',
    'Hanoi',
    'Math',
    'geometry,fractions',
    'midterm',
    '2023',
    'medium',
    'https://examplemathsite.edu',
    'https://examplemathsite.edu/tests/grade5-midterm-2023',
    '1. What is the area of a triangle with base 5 and height 3? 2. Calculate the fraction 3/4 + 1/2.',
    'What is the area of a triangle with base 5 and height 3?
Calculate the fraction 3/4 + 1/2.',
    ARRAY[0.12, 0.34, 0.56, 0.78]::VECTOR(384)
),
(
    'Grade 5 Practice Geometry Test',
    '5',
    'Hanoi',
    'Math',
    'geometry',
    'practice',
    '2022',
    'easy',
    'https://anothermathsite.edu',
    'https://anothermathsite.edu/tests/grade5-geometry-practice',
    '1. Find the perimeter of a square with side length 4. 2. Identify different types of triangles.',
    'Find the perimeter of a square with side length 4.
Identify different types of triangles.',
    ARRAY[0.15, 0.32, 0.58, 0.75]::VECTOR(384)
),
(
    'Calculus I Final Exam',
    'University',
    'Cambridge',
    'Math',
    'calculus,derivatives',
    'final',
    '2023',
    'hard',
    'https://mit.edu',
    'https://mit.edu/courses/calculus-final-2023',
    '1. Find the derivative of f(x) = x² + 3x - 5. 2. Evaluate ∫ sin(x) dx.',
    'Find the derivative of f(x) = x² + 3x - 5.
Evaluate ∫ sin(x) dx.',
    ARRAY[0.89, 0.23, 0.45, 0.67]::VECTOR(384)
);

-- Sample collections
INSERT INTO collections (name, description) VALUES 
('My Geometry Study List', 'A list of geometry exercises for grade 5'),
('Calculus Practice Problems', 'Advanced calculus problems for university students');

-- Add items to collections
INSERT INTO collection_items (collection_id, test_id) 
SELECT c.id, t.id FROM collections c, tests t 
WHERE c.name = 'My Geometry Study List' AND t.grade = '5' LIMIT 2;
