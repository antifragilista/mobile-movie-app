# 프로젝트 전체 구조 분석

## 프로젝트 개요

| 항목 | 내용 |
|---|---|
| 앱 이름 | Movie Flix |
| 플랫폼 | iOS / Android / Web (Expo) |
| 번들 ID | com.antifragilista.movieflix |
| 라우터 | Expo Router (파일 기반 라우팅) |
| 스타일링 | NativeWind v4 (Tailwind CSS) |
| 외부 API | TMDB (The Movie Database) |
| BaaS | Appwrite (검색 트렌드 데이터 저장) |

---

## 폴더 구조

```
mobile_movie_app/
├── app/                        # 화면 (Expo Router 파일 기반 라우팅)
│   ├── _layout.tsx             # 루트 레이아웃 (Stack 네비게이션)
│   ├── globals.css             # Tailwind 전역 CSS
│   ├── onboarding.tsx          # 온보딩 화면 (미구현)
│   ├── (tabs)/                 # 탭 네비게이션 그룹
│   │   ├── _layout.tsx         # 탭바 레이아웃 설정
│   │   ├── index.tsx           # 홈 화면 (트렌딩 + 최신 영화)
│   │   ├── search.tsx          # 검색 화면
│   │   ├── save.tsx            # 저장 화면 (미구현)
│   │   └── profile.tsx         # 프로필 화면 (미구현)
│   └── movies/
│       └── [id].tsx            # 영화 상세 화면 (미구현, 파일 없음)
│
├── components/                 # 재사용 가능한 UI 컴포넌트
│   ├── MovieCard.tsx           # 영화 카드 (그리드 목록용)
│   ├── TrendingCard.tsx        # 트렌딩 영화 카드 (가로 스크롤용)
│   └── SearchBar.tsx           # 검색창 컴포넌트
│
├── services/                   # 외부 API 통신 로직
│   ├── api.ts                  # TMDB API 함수
│   ├── appwrite.ts             # Appwrite TablesDB 함수
│   └── usefetch.ts             # 데이터 패칭 Custom Hook
│
├── constants/                  # 상수 (아이콘/이미지 경로)
│   ├── icons.ts                # 아이콘 이미지 모음
│   └── images.ts               # 배경/UI 이미지 모음
│
├── interfaces/
│   └── interfaces.d.ts         # TypeScript 전역 인터페이스 정의
│
├── assets/
│   ├── icons/                  # PNG 아이콘 파일들
│   └── images/                 # PNG 이미지 파일들
│
├── docs/                       # 프로젝트 문서
├── app.json                    # Expo 앱 설정
├── tailwind.config.js          # Tailwind 커스텀 테마 설정
├── babel.config.js             # Babel 설정 (NativeWind)
├── metro.config.js             # Metro 번들러 설정 (NativeWind)
├── tsconfig.json               # TypeScript 설정
└── .env                        # 환경변수 (API 키 등)
```

---

## 라우팅 구조

Expo Router는 파일 시스템 기반으로 라우트를 자동 생성합니다.

```
/                       → app/(tabs)/index.tsx      (홈)
/search                 → app/(tabs)/search.tsx     (검색)
/save                   → app/(tabs)/save.tsx       (저장)
/profile                → app/(tabs)/profile.tsx    (프로필)
/movies/[id]            → app/movies/[id].tsx       (영화 상세, 미구현)
/onboarding             → app/onboarding.tsx        (온보딩, 미구현)
```

> ⚠️ 알려진 버그: `_layout.tsx`에 `name="movie/[id]"`로 등록되어 있으나 실제 파일은 `movies/[id]` 경로. `MovieCard`, `TrendingCard`에서도 `/movie/${id}`로 링크 중 → `/movies/${id}`로 수정 필요.

---

## 데이터 흐름

```
사용자 액션
    │
    ▼
화면 컴포넌트 (index.tsx / search.tsx)
    │
    ├── useFetch (Custom Hook)
    │       │
    │       ├── fetchMovies()        → TMDB API → 영화 목록
    │       ├── fetchMovieDetails()  → TMDB API → 영화 상세
    │       └── getTrendingMovies()  → Appwrite TablesDB → 트렌딩 목록
    │
    └── updateSearchCount()          → Appwrite TablesDB → 검색 카운트 저장
```

---

## 주요 의존성

| 패키지 | 버전 | 용도 |
|---|---|---|
| expo | ~54.0.30 | Expo SDK |
| expo-router | ~6.0.21 | 파일 기반 라우팅 |
| react-native | 0.81.5 | 모바일 UI 프레임워크 |
| react | 19.1.0 | UI 라이브러리 |
| nativewind | ^4.2.1 | Tailwind CSS for React Native |
| tailwindcss | ^3.4.19 | CSS 유틸리티 클래스 |
| react-native-appwrite | ^0.25.0 | Appwrite BaaS SDK |
| react-native-reanimated | ~4.1.1 | 애니메이션 |
| @react-native-masked-view/masked-view | ^0.3.2 | 마스크 뷰 (트렌딩 번호 그라디언트) |

---

## 환경변수 (.env)

```env
EXPO_PUBLIC_MOVIE_API_KEY=...          # TMDB API Bearer Token
EXPO_PUBLIC_APPWRITE_PROJECT_ID=...    # Appwrite 프로젝트 ID
EXPO_PUBLIC_APPWRITE_DATABASE_ID=...   # Appwrite 데이터베이스 ID
EXPO_PUBLIC_APPWRITE_TABLE_ID=metrics  # Appwrite 테이블 ID
```

> `EXPO_PUBLIC_` 접두사: Expo에서 클라이언트 번들에 포함될 환경변수 규칙. 이 접두사가 없으면 앱에서 접근 불가.

---

## 커스텀 Tailwind 색상 테마

`tailwind.config.js`에 정의된 프로젝트 전용 색상:

| 이름 | 값 | 용도 |
|---|---|---|
| `primary` | `#030014` | 앱 기본 배경색 (매우 짙은 남색) |
| `secondary` | `#151312` | 탭바 배경색 |
| `accent` | `#AB8BFF` | 강조색 (보라색, 검색 아이콘, 선택 텍스트 등) |
| `light-100` | `#D6C6FF` | 연한 보라 |
| `light-200` | `#A8B5DB` | 연한 회색/파란색 (placeholder 등) |
| `light-300` | `#9CA4AB` | 더 연한 회색 (부제목 등) |
| `dark-100` | `#221f3d` | 어두운 보라 |
| `dark-200` | `#0f0d23` | SearchBar 배경색 |
| `dark-300` | `#0E0C16` | 가장 어두운 색 |
