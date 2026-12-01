-- INTEX demo for src_app: one fictional example per ERD table.
-- Run once after schema.sql. All inserts commit together. A conflicting ID or
-- unique name stops the transaction; existing records are never overwritten.
-- Demo bigint IDs use -1001 in each table so normal identity IDs remain available.
-- The staff record is inactive, the page is a draft, and the photo key is an
-- example only. All activity, consent and funding figures are illustrative.
BEGIN;

INSERT INTO src.pillars (
    pillar_id, name, description
) VALUES (
    -1001,
    'Job creation',
    'Support paid work and practical training through local businesses.'
);

INSERT INTO src.locations (
    location_id, name, latitude, longitude
) VALUES (
    -1001,
    'Demo workshop, Honiara',
    -9.43,
    159.95
);

INSERT INTO src.projects (
    project_id, pillar_id, location_id, name, description, status, start_date, end_date
) VALUES (
    -1001,
    -1001,
    -1001,
    'Demo bicycle repair workshop',
    'Train apprentices to maintain and repair bicycles.',
    'active',
    '2026-11-01',
    NULL
);

INSERT INTO src.businesses (
    business_id, project_id, name, description, website
) VALUES (
    -1001,
    -1001,
    'Demo Cycle Repair',
    'A fictional repair shop where apprentices practice on donated bicycles.',
    NULL
);

INSERT INTO src.metric_types (
    metric_type_id, name, unit
) VALUES (
    -1001,
    'Workshop attendance',
    'people'
);

INSERT INTO src.roles (
    role_id, name
) VALUES (
    -1001,
    'editor'
);

INSERT INTO src.staff_users (
    user_id, role_id, email, display_name, password_hash, mfa_enabled, active
) VALUES (
    '8d58b3c2-14c8-5a4c-8417-c83c3f59a108',
    -1001,
    'editor@example.org',
    'Demo Field Editor',
    '!disabled-demo-account',
    FALSE,
    FALSE
);

INSERT INTO src.field_entries (
    entry_id, project_id, user_id, location_id, business_id, observed_at, notes, review_status, reviewed_by, reviewed_at, review_notes, revision, updated_at
) VALUES (
    'a826c291-92ec-5846-8123-7814aa014a7b',
    -1001,
    '8d58b3c2-14c8-5a4c-8417-c83c3f59a108',
    -1001,
    -1001,
    '2026-11-23 10:00+11',
    'Eight participants practiced patching tires. Fictional field report.',
    'pending',
    NULL,
    NULL,
    NULL,
    1,
    '2026-11-23 10:30+11'
);

INSERT INTO src.metric_values (
    metric_value_id, entry_id, metric_type_id, value
) VALUES (
    -1001,
    'a826c291-92ec-5846-8123-7814aa014a7b',
    -1001,
    8
);

INSERT INTO src.photos (
    photo_id, entry_id, storage_key, caption, upload_status, captured_at
) VALUES (
    'b14b8a29-b0b9-5b5c-8704-d8580d364a31',
    'a826c291-92ec-5846-8123-7814aa014a7b',
    'demo/bicycle-workshop/tire-repair.jpg',
    'Demo participant practicing a tire repair.',
    'pending',
    '2026-11-23 10:05+11'
);

INSERT INTO src.consents (
    consent_id, entry_id, subject_reference, scope, granted, recorded_at, withdrawn_at, evidence_key
) VALUES (
    'dd396101-7038-588e-9dcd-650fc96d611c',
    'a826c291-92ec-5846-8123-7814aa014a7b',
    'demo-participant-01',
    'Fictional adult consent for the workshop photo and story.',
    TRUE,
    '2026-11-23 09:55+11',
    NULL,
    NULL
);

INSERT INTO src.photo_consents (
    photo_consent_id, photo_id, consent_id
) VALUES (
    -1001,
    'b14b8a29-b0b9-5b5c-8704-d8580d364a31',
    'dd396101-7038-588e-9dcd-650fc96d611c'
);

INSERT INTO src.audit_logs (
    audit_id, user_id, action, entity_type, entity_key, occurred_at, details
) VALUES (
    -1001,
    '8d58b3c2-14c8-5a4c-8417-c83c3f59a108',
    'create',
    'field_entry',
    'a826c291-92ec-5846-8123-7814aa014a7b',
    '2026-11-23 10:30+11',
    '{"demo": true, "review_status": "pending"}'
);

INSERT INTO src.contacts (
    contact_id, first_name, last_name, email, phone, organization, contact_type
) VALUES (
    -1001,
    'Rowan',
    'Example',
    'rowan@example.org',
    NULL,
    'Demo Coastal University',
    'university'
);

INSERT INTO src.inquiries (
    inquiry_id, contact_id, assigned_to, subject, message, category, status, received_at, due_at, closed_at
) VALUES (
    -1001,
    -1001,
    '8d58b3c2-14c8-5a4c-8417-c83c3f59a108',
    'Student team for the repair workshop',
    'Could our student team design a simple tool inventory for the workshop?',
    'university',
    'contacted',
    '2026-11-03 09:00+11',
    '2026-11-10 17:00+11',
    NULL
);

INSERT INTO src.inquiry_messages (
    message_id, inquiry_id, user_id, direction, body, status, ai_generated, created_at, sent_at
) VALUES (
    -1001,
    -1001,
    '8d58b3c2-14c8-5a4c-8417-c83c3f59a108',
    'outbound',
    'Yes. Please submit your proposal through the university project board.',
    'sent',
    FALSE,
    '2026-11-04 10:00+11',
    '2026-11-04 10:02+11'
);

INSERT INTO src.notifications (
    notification_id, user_id, inquiry_id, message, created_at, read_at
) VALUES (
    -1001,
    '8d58b3c2-14c8-5a4c-8417-c83c3f59a108',
    -1001,
    'New university inquiry about the workshop tool inventory.',
    '2026-11-03 09:01+11',
    '2026-11-04 09:50+11'
);

INSERT INTO src.content_pages (
    page_id, slug, pillar_id, project_id, title, status
) VALUES (
    -1001,
    'demo-bicycle-workshop',
    -1001,
    -1001,
    'Demo workshop field notes',
    'draft'
);

INSERT INTO src.content_versions (
    version_id, page_id, user_id, version_no, body, created_at, published_at
) VALUES (
    -1001,
    -1001,
    '8d58b3c2-14c8-5a4c-8417-c83c3f59a108',
    1,
    'Demo draft: eight participants practiced tire repair in the November workshop.',
    '2026-11-23 11:00+11',
    NULL
);

INSERT INTO src.content_photos (
    content_photo_id, version_id, photo_id
) VALUES (
    -1001,
    -1001,
    'b14b8a29-b0b9-5b5c-8704-d8580d364a31'
);

INSERT INTO src.content_consents (
    content_consent_id, version_id, consent_id
) VALUES (
    -1001,
    -1001,
    'dd396101-7038-588e-9dcd-650fc96d611c'
);

INSERT INTO src.university_projects (
    university_project_id, project_id, title, description, status, deadline
) VALUES (
    -1001,
    -1001,
    'Demo workshop tool inventory',
    'Develop a tool checkout sheet for the bicycle repair workshop.',
    'awarded',
    '2026-11-12'
);

INSERT INTO src.applications (
    application_id, university_project_id, contact_id, team_name, university, proposal, status, submitted_at
) VALUES (
    -1001,
    -1001,
    -1001,
    'Demo Inventory Team',
    'Demo Coastal University',
    'Interview the repair crew and test a paper checkout sheet.',
    'approved',
    '2026-11-10 15:00+11'
);

INSERT INTO src.milestones (
    milestone_id, application_id, title, due_date, status, funding_amount, currency, paid_at
) VALUES (
    -1001,
    -1001,
    'Test the checkout sheet with the workshop lead',
    '2026-12-04',
    'pending',
    300,
    'SBD',
    NULL
);

INSERT INTO src.rubric_criteria (
    criterion_id, university_project_id, name, max_score
) VALUES (
    -1001,
    -1001,
    'Usability in the workshop',
    10
);

INSERT INTO src.application_scores (
    score_id, application_id, criterion_id, user_id, score, comments
) VALUES (
    -1001,
    -1001,
    -1001,
    '8d58b3c2-14c8-5a4c-8417-c83c3f59a108',
    8,
    'Simple paper design. Test how mechanics record returned tools.'
);

COMMIT;

-- Inspect the relationship between a project, a field report, and its metric.
SELECT p.name AS project, e.review_status, t.name AS metric, v.value, t.unit
FROM src.projects AS p
JOIN src.field_entries AS e ON e.project_id = p.project_id
JOIN src.metric_values AS v ON v.entry_id = e.entry_id
JOIN src.metric_types AS t ON t.metric_type_id = v.metric_type_id
WHERE e.entry_id = 'a826c291-92ec-5846-8123-7814aa014a7b';
