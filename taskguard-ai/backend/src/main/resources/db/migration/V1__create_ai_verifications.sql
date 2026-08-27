CREATE TABLE IF NOT EXISTS ai_verifications (
    id VARCHAR(255) PRIMARY KEY,
    task_id VARCHAR(255) NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    ai_response TEXT,
    confidence DOUBLE PRECISION,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_verifications_task_id ON ai_verifications(task_id);
CREATE INDEX IF NOT EXISTS idx_ai_verifications_created_at ON ai_verifications(created_at DESC);
