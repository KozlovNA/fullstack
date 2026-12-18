# Идея приложения

**ReadForAll** - это онлайн-читалка книг с расширенным социальным взаимодействием, которая переносит механику постраничных/поабзацных комментариев (по образцу MangaLib) в сегмент профессиональной литературы. В отличие от классических читалок (Литрес, MyBook), где чтение - изолированный процесс, ReadForAll позволяет читателям обсуждать конкретные абзацы прямо во время чтения, видеть реакции других пользователей и делиться впечатлениями "в моменте", не выходя из книги. Особенно полезным, как мне кажется, эта фича будет для технических книг, в которых без консультации с другими людьми сложно разобраться (в частности, когда автору слишком много очев).

# Авторизация

Пользователи регистрируются и авторизуются в системе, после чего получают личный кабинет с историей чтения и прогрессом по книгам.

# Сущности

- **Пользователь:** профиль, учётные данные;
- **Книга:** метаданные, файл и структура текста, разбитая на абзацы/координаты;
- **Комментарий:** привязан к конкретному пользователю и координате текста в книге, может иметь ответы и метки, например "спойлер";
- **Хранение данных:** все сущности (пользователи, книги, комментарии и их привязки к тексту) хранятся в реляционной БД на бэкенде приложения.

# AI-интеграция

Планируется AI-модерация комментариев (проверка на токсичность и спойлеры под капотом через API LLM), функция "что было в предыдущих сериях" (краткое AI-напоминание сюжета прошлых глав перед продолжением чтения) и AI-диктор - озвучка книг через API синтеза речи для тех изданий, на которые еще не завезли официальную аудиокнигу.

# [Макет в Figma](https://www.figma.com/design/Rqh6zqUmvzJfUeBc12JR2M/ReadForAll?node-id=0-1)

# Запуск

Как запустить фронтенд - в [frontend/README.md](frontend/README.md).

Модели данных, запуск Django и примеры запросов к API - в [backend/README.md](backend/README.md).


# Схемы

1. Общая архитектура приложения

```mermaid
flowchart TB
    USER[Пользователь]

    subgraph FE[Frontend - React + Vite]
        APP[App.jsx]
        PAGES[Pages]
        UI[Components]
        HOOKS[Hooks - useFetch]
        API[api.js]
        RECORDS[records.js]

        APP --> PAGES
        PAGES --> UI
        PAGES --> HOOKS
        HOOKS --> API
        PAGES --> API
        API <--> RECORDS
    end

    PROXY[Vite Proxy - 5174]

    subgraph BE[Backend - Django REST Framework]
        URL[config/urls.py]
        ROUTES[reader/urls.py]
        VIEWS[views.py]
        SERIAL[serializers.py]
        FILTER[filters.py]
        MODELS[models.py]
        ADMIN[Django Admin]

        URL --> ROUTES
        URL --> ADMIN
        ROUTES --> VIEWS
        VIEWS --> FILTER
        VIEWS <--> SERIAL
        VIEWS <--> MODELS
        SERIAL <--> MODELS
        ADMIN <--> MODELS
    end

    subgraph STORAGE[Хранение данных]
        DB[(SQLite)]
        MEDIA[Media Files]
    end

    USER <--> APP
    API <-->|Local REST API - 8000| URL
    API <-->|/api/| PROXY
    PROXY <--> URL
    URL --> MEDIA
    MODELS <--> DB

    style FE fill:#dbeafe,stroke:#2563eb,color:#000
    style BE fill:#dcfce7,stroke:#16a34a,color:#000
    style STORAGE fill:#fef3c7,stroke:#d97706,color:#000
```

2. Архитектура фронтенда

```mermaid
flowchart TD
    MAIN[main.jsx] --> APP[App.jsx]

    APP --> LAYOUT[Layout]
    APP --> READER[ReaderPage]
    APP --> AUTH[AuthPage]

    LAYOUT --> HOME[HomePage]
    LAYOUT --> CATALOG[CatalogPage]
    LAYOUT --> BOOK[BookPage]
    LAYOUT --> PROFILE[ProfilePage]
    LAYOUT --> DISCUSSIONS[DiscussionsPage]

    READER --> AREA[ReadingArea]
    READER --> PANEL[DiscussionPanel]
    READER --> AI[AiRecap]
    READER --> PLAYER[NarratorPlayer]

    AREA --> PARAGRAPH[Paragraph]
    AREA --> TITLE[ChapterTitle]

    PANEL --> LIST[CommentList]
    PANEL --> COMPOSER[Composer]
    PANEL --> FILTERS[CommentFilters]

    LIST --> ITEM[CommentItem]

    style MAIN fill:#1e40af,color:#fff
    style APP fill:#2563eb,color:#fff
    style LAYOUT fill:#60a5fa,color:#000
    style READER fill:#0891b2,color:#fff
    style PANEL fill:#7c3aed,color:#fff
    style AREA fill:#7c3aed,color:#fff
```

3. Архитектура бэкенда

```mermaid
flowchart TD
    REQUEST[HTTP Request]

    REQUEST --> CONFIG[config/urls.py]

    CONFIG --> ADMIN[Django Admin]
    CONFIG --> URL[reader/urls.py]
    CONFIG --> MEDIA[Media Files]

    URL --> VIEWS[views.py]

    VIEWS --> FILTERS[filters.py]
    VIEWS --> SERIALIZERS[serializers.py]
    VIEWS --> ORM[Django ORM]

    SERIALIZERS --> ORM
    ADMIN --> ORM

    subgraph MODELS[models.py]
        USERS[User - Badge]
        BOOKS[Book - Chapter - Paragraph]
        COMMENTS[Comment]
        LIBRARY[LibraryEntry - Bookmark]
        HISTORY[ReadingHistory]
    end

    ORM --> USERS
    ORM --> BOOKS
    ORM --> COMMENTS
    ORM --> LIBRARY
    ORM --> HISTORY

    USERS --> DB[(SQLite)]
    BOOKS --> DB
    COMMENTS --> DB
    LIBRARY --> DB
    HISTORY --> DB

    style CONFIG fill:#15803d,color:#fff
    style VIEWS fill:#15803d,color:#fff
    style ORM fill:#047857,color:#fff
    style MODELS fill:#dcfce7,stroke:#16a34a,color:#000
    style DB fill:#334155,color:#fff
```

4. Взаимодействие фронтенда и бэкенда

```mermaid
flowchart LR
    subgraph FRONT[React]
        PAGE[Page]
        HOOK[useFetch]
        API[api.js]
        RECORDS[records.js]

        PAGE --> HOOK
        HOOK --> API
        PAGE --> API
        API <--> RECORDS
    end

    subgraph BACK[Django REST Framework]
        URL[urls.py]
        VIEW[views.py]
        SERIAL[serializers.py]
        MODEL[models.py]

        URL --> VIEW
        VIEW <--> SERIAL
        SERIAL <--> MODEL
        VIEW <--> MODEL
    end

    API <-->|HTTP JSON| URL
    MODEL <--> DB[(SQLite)]

    style FRONT fill:#dbeafe,stroke:#2563eb,color:#000
    style BACK fill:#dcfce7,stroke:#16a34a,color:#000
    style DB fill:#334155,color:#fff
```

5. Концептуальная модель базы данных

```mermaid
flowchart TB
    USER[Пользователь]
    BADGE[Достижение]
    BOOK[Книга]
    CHAPTER[Глава]
    PARAGRAPH[Абзац]
    COMMENT[Комментарий]
    LIBRARY[Библиотека]
    HISTORY[История чтения]
    BOOKMARK[Закладка]

    USER <-->|M:N| BADGE

    USER -->|1:N| LIBRARY
    USER -->|1:N| HISTORY
    USER -->|1:N| BOOKMARK
    USER -->|1:N| COMMENT

    BOOK -->|1:N| LIBRARY
    BOOK -->|1:N| CHAPTER

    CHAPTER -->|1:N| PARAGRAPH

    PARAGRAPH -->|1:N| COMMENT
    PARAGRAPH -->|1:N| BOOKMARK
    PARAGRAPH -->|1:N| LIBRARY

    COMMENT -->|1:N Ответы| COMMENT

    style USER fill:#2563eb,color:#fff
    style BOOK fill:#16a34a,color:#fff
    style CHAPTER fill:#bbf7d0,color:#000
    style PARAGRAPH fill:#bbf7d0,color:#000
    style COMMENT fill:#9333ea,color:#fff
    style LIBRARY fill:#fef3c7,color:#000
    style HISTORY fill:#fef3c7,color:#000
    style BOOKMARK fill:#fef3c7,color:#000
    style BADGE fill:#dbeafe,color:#000
```

6. ER-диаграмма базы данных

```mermaid
erDiagram
    USER {
        bigint id PK
        varchar username UK
        varchar email UK
        varchar password
        varchar name
        varchar avatar
        varchar avatar_color
        boolean hide_spoilers
        boolean recap
        boolean auto_scroll
        varchar voice
        float speed
        datetime date_joined
    }

    BADGE {
        bigint id PK
        varchar name UK
    }

    USER_BADGE {
        bigint id PK
        bigint user_id FK
        bigint badge_id FK
    }

    BOOK {
        bigint id PK
        varchar title
        varchar author
        text description
        varchar topic
        varchar level
        varchar language
        int year
        int pages
        float reading_hours
        varchar cover
        varchar cover_color
        varchar file
        varchar audio_file
        varchar audio_type
        float rating
        int rating_count
    }

    CHAPTER {
        bigint id PK
        bigint book_id FK
        int number
        varchar title
        text ai_recap
    }

    PARAGRAPH {
        bigint id PK
        bigint chapter_id FK
        int order
        varchar type
        text text
    }

    COMMENT {
        bigint id PK
        bigint user_id FK
        bigint paragraph_id FK
        bigint parent_id FK "nullable"
        bigint reply_to_id FK "nullable"
        text text
        boolean is_spoiler
        boolean is_question
        int votes
        varchar moderation
        datetime created_at
        datetime updated_at
    }

    LIBRARY_ENTRY {
        bigint id PK
        bigint user_id FK
        bigint book_id FK
        bigint paragraph_id FK "nullable"
        int percent
        varchar status
        datetime updated_at
    }

    READING_HISTORY {
        bigint id PK
        bigint user_id FK
        date date
        int minutes
    }

    BOOKMARK {
        bigint id PK
        bigint user_id FK
        bigint paragraph_id FK
        datetime created_at
    }

    USER ||--o{ USER_BADGE : has
    BADGE ||--o{ USER_BADGE : assigned

    BOOK ||--o{ CHAPTER : contains
    CHAPTER ||--o{ PARAGRAPH : contains

    USER ||--o{ COMMENT : writes
    PARAGRAPH ||--o{ COMMENT : has
    COMMENT o|--o{ COMMENT : parent
    COMMENT o|--o{ COMMENT : reply_to

    USER ||--o{ LIBRARY_ENTRY : owns
    BOOK ||--o{ LIBRARY_ENTRY : belongs
    PARAGRAPH o|--o{ LIBRARY_ENTRY : position

    USER ||--o{ READING_HISTORY : tracks

    USER ||--o{ BOOKMARK : creates
    PARAGRAPH ||--o{ BOOKMARK : references
```

Обозначения:

- PK - первичный ключ.
- FK - внешний ключ.
- UK - уникальный ключ.
- 1:N - один ко многим.
- M:N - многие ко многим.
- nullable - допускается значение NULL.
  Служебные таблицы Django и часть наследуемых полей AbstractUser опущены.

7. Диаграмма последовательности чтения книги

```mermaid
sequenceDiagram
    actor User as Пользователь
    participant React as ReaderPage
    participant API as api.js
    participant Django as Django REST
    participant DB as SQLite

    User->>React: Открывает главу

    React->>API: useFetch
    API->>Django: GET /api/chapters/1/
    Django->>DB: SELECT chapter
    DB-->>Django: Данные главы
    Django-->>API: 200 OK
    API-->>React: Данные главы

    React->>API: Получить абзацы
    API->>Django: GET /api/paragraphs/?chapter=1&ordering=order
    Django->>DB: SELECT paragraphs
    DB-->>Django: Абзацы
    Django-->>API: 200 OK
    API-->>React: Список абзацев

    React->>API: Получить комментарии
    API->>Django: GET /api/comments/
    Django->>DB: SELECT comments
    DB-->>Django: Комментарии
    Django-->>API: 200 OK
    API-->>React: Список комментариев

    React-->>User: Отображение главы
```
