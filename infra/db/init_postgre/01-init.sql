-- 1. 사용자 테이블
CREATE TABLE users (
    user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    nickname VARCHAR(255) NOT NULL,
    profile VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. 회고 프로젝트
CREATE TABLE retrospective_project (
    retro_project_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    owner_id BIGINT NOT NULL REFERENCES users(user_id),
    name VARCHAR(255),
    description VARCHAR(255),
    is_team BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. 회고 폴더
CREATE TABLE retrospective_folder (
    retro_folder_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    retro_project_id BIGINT NOT NULL REFERENCES retrospective_project(retro_project_id),
    title VARCHAR(255),
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. 회고
CREATE TABLE retrospect (
    retro_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    retro_project_id BIGINT NOT NULL REFERENCES retrospective_project(retro_project_id),
    retro_folder_id BIGINT REFERENCES retrospective_folder(retro_folder_id),
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    start_date TIMESTAMP,
    end_date TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. 팀 멤버
CREATE TABLE retrospective_members (
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    retro_project_id BIGINT NOT NULL REFERENCES retrospective_project(retro_project_id),
    is_admin BOOLEAN NOT NULL,
    joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, retro_project_id)
);

-- 6. 개발일지 프로젝트
CREATE TABLE devlog_project (
    devlog_project_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    name VARCHAR(255),
    description VARCHAR(255),
    repositories JSONB,
    last_devlog_at TIMESTAMP,
    last_commit_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
);

-- 7. 개발일지
CREATE TABLE devlog (
    devlog_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    devlog_project_id BIGINT NOT NULL REFERENCES  devlog_project(devlog_project_id),
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    title VARCHAR(255),
    content TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. 개발일지 즐겨찾기
CREATE TABLE devlog_favorites (
    favorite_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    devlog_id BIGINT NOT NULL REFERENCES devlog(devlog_id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9. 도장 (스탬프)
CREATE TABLE stamp (
    stamp_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    devlog_id BIGINT NOT NULL REFERENCES devlog(devlog_id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10. 태그
CREATE TABLE tag (
    tag_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);

-- 11. 일지-태그 다대다 관계
CREATE TABLE devlog_tags (
    devlog_id BIGINT NOT NULL REFERENCES devlog(devlog_id),
    tag_id BIGINT NOT NULL REFERENCES tag(tag_id),
    PRIMARY KEY (devlog_id, tag_id)
);

-- 12. Git 토큰
CREATE TABLE git_token (
    token_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    type VARCHAR(255) NOT NULL,
    access_token VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 13. Git 연동
CREATE TABLE git_devlog_project (
    devlog_project_id BIGINT NOT NULL REFERENCES devlog_project(devlog_project_id),
    token_id BIGINT NOT NULL REFERENCES git_token(token_id),
    PRIMARY KEY (devlog_project_id, token_id)
);

-- 14. Git 커밋
CREATE TABLE git_commit (
    commit_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    devlog_project_id BIGINT NOT NULL REFERENCES devlog_project(devlog_project_id)
);

INSERT INTO users (email, nickname, profile)
VALUES ('testuser@example.com', '테스트유저', 'https://example.com/profile.png');