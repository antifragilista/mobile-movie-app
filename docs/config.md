# 설정 파일 분석

## 설정 파일 목록

| 파일 | 역할 |
|---|---|
| `app.json` | Expo 앱 전체 설정 |
| `tailwind.config.js` | Tailwind 커스텀 테마 |
| `babel.config.js` | Babel 트랜스파일러 설정 |
| `metro.config.js` | Metro 번들러 설정 |
| `tsconfig.json` | TypeScript 컴파일러 설정 |
| `.env` | 환경변수 (API 키 등) |
| `nativewind-env.d.ts` | NativeWind 타입 선언 |
| `interfaces/interfaces.d.ts` | 전역 TypeScript 인터페이스 |

---

## app.json — Expo 앱 설정

```
역할: Expo 앱의 메타데이터, 아이콘, 스플래시 스크린, 플러그인 등 전체 설정.
```

### 주요 설정

| 키 | 값 | 설명 |
|---|---|---|
| `name` | `"Movie Flix"` | 앱 표시 이름 |
| `slug` | `"movie-flix"` | Expo 서비스 식별자 |
| `scheme` | `"mobilemovieapp"` | 딥링크 URL 스킴 (`mobilemovieapp://`) |
| `newArchEnabled` | `true` | React Native 신규 아키텍처 활성화 |
| `userInterfaceStyle` | `"automatic"` | 시스템 다크/라이트 모드 자동 적용 |

### 번들 식별자

| 플랫폼 | 값 |
|---|---|
| iOS `bundleIdentifier` | `com.antifragilista.movieflix` |
| Android `package` | `com.antifragilista.movieflix` |

### 딥링크 URL 예시

```
mobilemovieapp:///              → 홈
mobilemovieapp:///search        → 검색
mobilemovieapp:///movies/123    → 영화 상세
```

### 플러그인

- `expo-router`: 파일 기반 라우팅
- `expo-splash-screen`: 스플래시 스크린 설정 (이미지, 배경색 다크/라이트 각각 설정)

### 기타

- `experiments.typedRoutes: true`: expo-router의 TypeScript 경로 타입 자동 생성

---

## tailwind.config.js — Tailwind 테마

```
역할: NativeWind에서 사용할 Tailwind 설정. 프로젝트 전용 커스텀 색상 정의.
```

### content 경로

```javascript
content: [
  "./app/**/*.{js,jsx,ts,tsx}",
  "./components/**/*.{js,jsx,ts,tsx}"
]
```

Tailwind가 클래스를 스캔할 파일 경로. **이 경로에 없는 파일의 클래스는 빌드에서 제외됨.**

> ⚠️ 과거 `component/`(단수) 폴더를 사용했다면 `components/`(복수)로 경로가 매칭되지 않아 Tailwind가 적용 안 되는 문제 발생.

### 커스텀 색상

```javascript
colors: {
  primary: "#030014",       // 앱 기본 배경 (짙은 남색/보라색)
  secondary: "#151312",     // 탭바 배경
  light: {
    100: '#D6C6FF',         // 연한 보라
    200: '#A8B5DB',         // 연한 회색/파란색 (placeholder)
    300: '#9CA4AB'          // 연한 회색 (부제목)
  },
  dark: {
    100: '#221f3d',         // 어두운 보라
    200: '#0f0d23',         // SearchBar 배경
    300: '#0E0C16'          // 가장 어두운 색
  },
  accent: '#AB8BFF',        // 강조색 (보라색, 검색 아이콘, 선택 텍스트)
}
```

---

## babel.config.js — Babel 설정

```
역할: NativeWind v4 동작에 필요한 Babel 설정.
     JSX 변환 시 NativeWind의 className 처리를 활성화.
```

```javascript
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
    ],
  };
};
```

### jsxImportSource: "nativewind"

- JSX를 React 대신 NativeWind의 JSX 팩토리로 변환
- 이를 통해 `className` prop이 React Native의 `style`로 자동 변환됨
- NativeWind v4 필수 설정

### NativeWind 버전별 차이

| 버전 | babel 설정 |
|---|---|
| v2 / v3 | `"nativewind/babel"` preset 추가 필요 |
| **v4 (현재)** | `jsxImportSource: "nativewind"` 만 필요 |

> `"nativewind/babel"`은 v4에서 불필요하며 충돌 원인이 될 수 있어 제거됨.

---

## metro.config.js — Metro 번들러 설정

```
역할: NativeWind가 Tailwind CSS를 처리할 수 있도록 Metro 번들러에 플러그인 적용.
```

```javascript
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: './app/globals.css' });
```

- `withNativeWind`: Metro 번들러가 CSS 파일을 처리하도록 설정
- `input: './app/globals.css'`: Tailwind 지시어(`@tailwind base/components/utilities`)가 있는 CSS 파일 경로

---

## tsconfig.json — TypeScript 설정

```
역할: TypeScript 컴파일러 옵션 및 경로 별칭 설정.
```

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": [
    "**/*.ts",
    "**/*.tsx",
    ".expo/types/**/*.ts",
    "expo-env.d.ts",
    "nativewind-env.d.ts"
  ]
}
```

### paths 경로 별칭

```typescript
"@/*": ["./*"]
```

`@/`가 프로젝트 루트로 매핑됨:

```typescript
// 절대 경로 사용 가능
import { icons } from "@/constants/icons";
import SearchBar from "@/components/SearchBar";

// 상대 경로 대신 사용 (../../ 등 복잡한 경로 불필요)
```

### strict 모드

`"strict": true`: TypeScript 엄격 모드 활성화. 타입 안전성 강화.

---

## .env — 환경변수

```
역할: API 키 등 민감한 정보를 코드에서 분리하여 관리.
     EXPO_PUBLIC_ 접두사로 클라이언트 번들에 포함 여부 제어.
```

```env
EXPO_PUBLIC_MOVIE_API_KEY=...           # TMDB API Bearer Token
EXPO_PUBLIC_APPWRITE_PROJECT_ID=...     # Appwrite 프로젝트 ID
EXPO_PUBLIC_APPWRITE_DATABASE_ID=...    # Appwrite 데이터베이스 ID
EXPO_PUBLIC_APPWRITE_TABLE_ID=metrics   # Appwrite 테이블 ID
```

### EXPO_PUBLIC_ 접두사 규칙

| 접두사 | 클라이언트 접근 | 용도 |
|---|---|---|
| `EXPO_PUBLIC_` | ✅ 가능 | 앱에서 사용할 값 |
| 없음 | ❌ 불가 | 서버 전용 (빌드 스크립트 등) |

> .env 파일은 반드시 `.gitignore`에 추가하여 Git에 커밋되지 않도록 관리해야 함.

---

## interfaces/interfaces.d.ts — 전역 타입 정의

```
역할: 프로젝트 전체에서 사용하는 TypeScript 인터페이스를 전역으로 선언.
     `.d.ts` 파일이므로 import 없이 어디서든 사용 가능.
```

### Movie

TMDB API `/discover/movie`, `/search/movie` 응답의 개별 영화 타입.

| 필드 | 타입 | 설명 |
|---|---|---|
| `id` | `number` | TMDB 영화 ID |
| `title` | `string` | 영화 제목 |
| `poster_path` | `string` | 포스터 이미지 경로 (앞에 `/` 포함) |
| `vote_average` | `number` | 평점 (0~10) |
| `release_date` | `string` | 개봉일 (YYYY-MM-DD) |
| 기타 | - | adult, backdrop_path, genre_ids 등 |

### TrendingMovie

Appwrite TablesDB에 저장된 검색 트렌드 데이터 타입.

| 필드 | 타입 | 설명 |
|---|---|---|
| `searchTerm` | `string` | 검색어 |
| `movie_id` | `number` | TMDB 영화 ID |
| `title` | `string` | 영화 제목 |
| `count` | `number` | 검색 횟수 |
| `poster_url` | `string` | 포스터 전체 URL (Movie의 poster_path와 다름) |

### MovieDetails

TMDB `/movie/{id}` 응답의 상세 영화 타입. 현재 사용되지 않음(상세 화면 미구현).

### TrendingCardProps

```typescript
interface TrendingCardProps {
  movie: TrendingMovie;
  index: number;  // 순위 표시용 (0부터 시작)
}
```

---

## nativewind-env.d.ts — NativeWind 타입 선언

```typescript
/// <reference types="nativewind/types" />
```

NativeWind가 생성하는 타입 파일. `className` prop의 TypeScript 타입을 제공.
직접 수정하지 않으며 NativeWind가 자동으로 관리.
