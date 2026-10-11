-- Preserve project scope and origin consistency even for direct SQL writes.
ALTER TABLE "defects" ADD CONSTRAINT "defect_origin_consistent" CHECK (("source" = 'MANUAL' AND "test_execution_id" IS NULL) OR ("source" = 'EXECUTION' AND "test_execution_id" IS NOT NULL));
ALTER TABLE "requirements" ADD CONSTRAINT "requirement_project_identity" UNIQUE ("id", "project_id");
ALTER TABLE "test_cases" ADD CONSTRAINT "test_case_project_identity" UNIQUE ("id", "project_id");
ALTER TABLE "test_executions" ADD CONSTRAINT "execution_project_identity" UNIQUE ("id", "project_id");
ALTER TABLE "requirement_versions" ADD CONSTRAINT "version_requirement_identity" UNIQUE ("id", "requirement_id");
ALTER TABLE "requirement_test_cases" ADD CONSTRAINT "coverage_requirement_scope" FOREIGN KEY ("requirement_id", "project_id") REFERENCES "requirements" ("id", "project_id");
ALTER TABLE "requirement_test_cases" ADD CONSTRAINT "coverage_case_scope" FOREIGN KEY ("test_case_id", "project_id") REFERENCES "test_cases" ("id", "project_id");
ALTER TABLE "requirement_test_cases" ADD CONSTRAINT "coverage_version_owner" FOREIGN KEY ("reviewed_version_id", "requirement_id") REFERENCES "requirement_versions" ("id", "requirement_id");
ALTER TABLE "test_executions" ADD CONSTRAINT "execution_case_scope" FOREIGN KEY ("test_case_id", "project_id") REFERENCES "test_cases" ("id", "project_id");
ALTER TABLE "defects" ADD CONSTRAINT "defect_execution_scope" FOREIGN KEY ("test_execution_id", "project_id") REFERENCES "test_executions" ("id", "project_id");
ALTER TABLE "requirements" ADD CONSTRAINT "current_version_owner" FOREIGN KEY ("current_version_id", "id") REFERENCES "requirement_versions" ("id", "requirement_id");
ALTER TABLE "requirements" ADD CONSTRAINT "approved_version_owner" FOREIGN KEY ("approved_version_id", "id") REFERENCES "requirement_versions" ("id", "requirement_id");
