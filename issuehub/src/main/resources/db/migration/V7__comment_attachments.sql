-- ===============================
-- Comment Attachments table
-- ===============================
CREATE TABLE comment_attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    comment_id UUID NOT NULL,

    file_url VARCHAR(500) NOT NULL,
    file_type VARCHAR(20) NOT NULL,
    uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_comment_attachments_comment
        FOREIGN KEY (comment_id)
        REFERENCES comments(id)
        ON DELETE CASCADE
);

-- ===============================
-- Indexes
-- ===============================
CREATE INDEX idx_comment_attachments_comment_id ON comment_attachments(comment_id);